-- Edu Compass Phase 3: reviewed additive schema.
-- Run on the existing Edu-Compass project AFTER Phase 2 (001-003).
-- No credentials, no existing-table changes, no service-role access.
-- If any of the six tables already exists, stop and inspect rather than
-- silently applying incompatible definitions. All changes are transactional.
BEGIN;
DO $preflight$
DECLARE
  t text;
BEGIN
  IF to_regclass('public.profiles') IS NULL
     OR to_regclass('public.role_assignments') IS NULL
     OR to_regprocedure('auth_internal.is_admin(uuid)') IS NULL THEN
    RAISE EXCEPTION 'Reviewed Phase 2 schema and admin helper are required';
  END IF;
  IF NOT has_schema_privilege('authenticated', 'auth_internal', 'USAGE')
     OR NOT has_function_privilege('authenticated',
          'auth_internal.is_admin(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Phase 2 admin helper permissions do not match the reviewed baseline';
  END IF;
  FOREACH t IN ARRAY ARRAY['career_categories', 'careers',
    'educational_pathways', 'entrance_exams', 'career_skills', 'saved_careers']
  LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      RAISE EXCEPTION 'Phase 3 table % already exists; inspect migration history', t;
    END IF;
  END LOOP;
END;
$preflight$;

-- Career Categories table
CREATE TABLE public.career_categories (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  name varchar(255) NOT NULL UNIQUE,
  slug varchar(255) NOT NULL UNIQUE,
  description text,
  icon_name varchar(50),
  display_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Careers table (main career profiles)
CREATE TABLE public.careers (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.career_categories(id) ON DELETE CASCADE,
  title varchar(255) NOT NULL,
  slug varchar(255) NOT NULL UNIQUE,
  short_description text,
  full_description text,
  who_is_suitable text,
  relevant_interests text[] DEFAULT ARRAY[]::text[],
  relevant_skills text[] DEFAULT ARRAY[]::text[],
  educational_qualifications text[],
  preferred_subjects text[] DEFAULT ARRAY[]::text[],
  duration_text varchar(255),
  affordability_level varchar(50) CHECK (affordability_level IN ('very-low', 'low', 'medium', 'high')), -- NULL = not verified
  job_opportunities text,
  government_opportunities text,
  higher_education_options text,
  reference_links text[] DEFAULT ARRAY[]::text[],
  verified_date date,
  english_title varchar(255),
  telugu_title varchar(255),
  telugu_description text,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Educational Pathways table
CREATE TABLE public.educational_pathways (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  career_id uuid NOT NULL REFERENCES public.careers(id) ON DELETE CASCADE,
  education_stage varchar(50) NOT NULL CHECK (education_stage IN ('after_10', 'after_12', 'vocational')),
  pathway_title varchar(255) NOT NULL,
  description text,
  options text[] DEFAULT ARRAY[]::text[],
  duration_text varchar(255),
  affordability_level varchar(50) CHECK (affordability_level IN ('very-low', 'low', 'medium', 'high')),
  display_order integer DEFAULT 0,
  english_title varchar(255),
  telugu_title varchar(255),
  telugu_description text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE (career_id, education_stage, pathway_title)
);

-- Entrance Exams table
CREATE TABLE public.entrance_exams (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  career_id uuid NOT NULL REFERENCES public.careers(id) ON DELETE CASCADE,
  exam_name varchar(255) NOT NULL,
  exam_code varchar(100),
  conducting_authority varchar(255),
  when_applicable varchar(255),
  reference_link varchar(500),
  important_notes text,
  english_name varchar(255),
  telugu_name varchar(255),
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE (career_id, exam_name)
);

-- Saved Careers table (for authenticated students)
CREATE TABLE public.saved_careers (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  career_id uuid NOT NULL REFERENCES public.careers(id) ON DELETE CASCADE,
  saved_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, career_id)
);

-- Career Skills table (many-to-many)
CREATE TABLE public.career_skills (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  career_id uuid NOT NULL REFERENCES public.careers(id) ON DELETE CASCADE,
  skill_name varchar(255) NOT NULL,
  skill_category varchar(100) CHECK (skill_category IN ('technical', 'soft', 'domain')),
  proficiency_level varchar(50) CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced')),
  english_name varchar(255),
  telugu_name varchar(255),
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(career_id, skill_name)
);

-- Create indexes for performance
CREATE INDEX idx_careers_category_id ON public.careers(category_id);
CREATE INDEX idx_careers_is_published ON public.careers(is_published);
CREATE INDEX idx_saved_careers_career_id ON public.saved_careers(career_id);

-- Enable RLS on new tables
ALTER TABLE public.career_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.careers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.educational_pathways ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entrance_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_careers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_skills ENABLE ROW LEVEL SECURITY;

-- Explicit grants: remove any inherited/default object grants first.
-- TRUNCATE, REFERENCES, TRIGGER, grant options, etc. must not be granted
-- to browser roles. Only row-level DML is allowed where policies permit.
REVOKE ALL ON TABLE public.career_categories,
    public.careers,
    public.educational_pathways,
    public.entrance_exams,
    public.career_skills,
    public.saved_careers
    FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT ON TABLE public.career_categories,
    public.careers,
    public.educational_pathways,
    public.entrance_exams,
    public.career_skills TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.career_categories,
    public.careers,
    public.educational_pathways,
    public.entrance_exams,
    public.career_skills TO authenticated;
GRANT SELECT, DELETE ON TABLE public.saved_careers TO authenticated;
GRANT INSERT (user_id, career_id) ON TABLE public.saved_careers TO authenticated;

-- Anon public reads cannot invoke a private authenticated-only helper.
-- Admin catalog write/read policies target authenticated explicitly.
CREATE POLICY anyone_read_career_categories ON public.career_categories
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY anyone_read_published_careers ON public.careers
  FOR SELECT TO anon, authenticated USING (is_published IS TRUE);

CREATE POLICY anyone_read_published_educational_pathways ON public.educational_pathways
  FOR SELECT TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM public.careers AS c
      WHERE c.id = educational_pathways.career_id AND c.is_published IS TRUE)
  );

CREATE POLICY anyone_read_published_entrance_exams ON public.entrance_exams
  FOR SELECT TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM public.careers AS c
      WHERE c.id = entrance_exams.career_id AND c.is_published IS TRUE)
  );

CREATE POLICY anyone_read_published_career_skills ON public.career_skills
  FOR SELECT TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM public.careers AS c
      WHERE c.id = career_skills.career_id AND c.is_published IS TRUE)
  );

CREATE POLICY admin_manage_career_categories ON public.career_categories
  FOR ALL TO authenticated
  USING (auth_internal.is_admin(auth.uid()))
  WITH CHECK (auth_internal.is_admin(auth.uid()));

CREATE POLICY admin_manage_careers ON public.careers
  FOR ALL TO authenticated
  USING (auth_internal.is_admin(auth.uid()))
  WITH CHECK (auth_internal.is_admin(auth.uid()));

CREATE POLICY admin_manage_educational_pathways ON public.educational_pathways
  FOR ALL TO authenticated
  USING (auth_internal.is_admin(auth.uid()))
  WITH CHECK (auth_internal.is_admin(auth.uid()));

CREATE POLICY admin_manage_entrance_exams ON public.entrance_exams
  FOR ALL TO authenticated
  USING (auth_internal.is_admin(auth.uid()))
  WITH CHECK (auth_internal.is_admin(auth.uid()));

CREATE POLICY admin_manage_career_skills ON public.career_skills
  FOR ALL TO authenticated
  USING (auth_internal.is_admin(auth.uid()))
  WITH CHECK (auth_internal.is_admin(auth.uid()));

-- The Phase 2 role_assignments own-row policy admits only the caller's
-- approved student role for this check. No new SECURITY DEFINER function.
-- Only published careers can be newly bookmarked.
-- Existing bookmarks can be removed after a career is unpublished.
-- No public, admin-wide, UPDATE or service-role bookmark privilege.
CREATE POLICY users_read_own_saved ON public.saved_careers
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY students_insert_own_saved ON public.saved_careers
  FOR INSERT TO authenticated WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.role_assignments AS ra
      WHERE ra.user_id = auth.uid() AND ra.role = 'student'
        AND ra.status = 'approved'
    )
    AND EXISTS (
      SELECT 1 FROM public.careers AS c
      WHERE c.id = saved_careers.career_id AND c.is_published IS TRUE
    )
  );
CREATE POLICY users_delete_own_saved ON public.saved_careers
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Verify effective grants (including inherited grants) before commit.
DO $verify$
DECLARE
  t text;
  rel text;
BEGIN
  FOREACH t IN ARRAY ARRAY['career_categories', 'careers',
    'educational_pathways', 'entrance_exams', 'career_skills', 'saved_careers']
  LOOP
    rel := 'public.' || t;
    IF NOT (SELECT c.relrowsecurity FROM pg_catalog.pg_class AS c
       WHERE c.oid = to_regclass(rel)) THEN
      RAISE EXCEPTION 'RLS missing for %', rel;
    END IF;
    IF has_table_privilege('authenticated', rel, 'TRUNCATE, REFERENCES, TRIGGER')
       OR has_table_privilege('anon', rel, 'INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER') THEN
      RAISE EXCEPTION 'Unsafe effective table privileges on %', rel;
    END IF;
    IF t <> 'saved_careers' AND
       (NOT has_table_privilege('anon', rel, 'SELECT')
        OR NOT has_table_privilege('authenticated', rel, 'SELECT')) THEN
      RAISE EXCEPTION 'Public catalog read grant missing on %', rel;
    END IF;
  END LOOP;
  IF has_table_privilege('anon', 'public.saved_careers', 'SELECT')
     OR has_any_column_privilege('anon', 'public.saved_careers', 'SELECT, INSERT, UPDATE')
     OR has_table_privilege('authenticated', 'public.saved_careers', 'UPDATE')
     OR has_column_privilege('authenticated', 'public.saved_careers', 'id', 'INSERT')
     OR has_column_privilege('authenticated', 'public.saved_careers', 'saved_at', 'INSERT')
     OR NOT has_column_privilege('authenticated', 'public.saved_careers', 'user_id', 'INSERT')
     OR NOT has_column_privilege('authenticated', 'public.saved_careers', 'career_id', 'INSERT') THEN
    RAISE EXCEPTION 'Unexpected bookmark privileges';
  END IF;
END;
$verify$;
COMMIT;

-- Result: six rows, all rls_enabled = true. This is not a live user-session test.
SELECT c.relname AS table_name, c.relrowsecurity AS rls_enabled
FROM pg_catalog.pg_class AS c
JOIN pg_catalog.pg_namespace AS n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relname IN
 ('career_categories','careers','educational_pathways',
  'entrance_exams','career_skills','saved_careers')
ORDER BY c.relname;
