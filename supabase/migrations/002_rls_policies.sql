-- Edu Compass: reviewed Phase 2 authorization baseline.
-- Intended for a fresh development database after 001_initial_schema.sql.
-- No real student data. Student/mentor onboarding writes remain deferred.

CREATE SCHEMA IF NOT EXISTS auth_internal AUTHORIZATION postgres;
REVOKE ALL ON SCHEMA auth_internal FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA auth_internal TO authenticated;

-- Current-user-only helpers. A private, non-exposed schema and fixed
-- search_path prevent arbitrary caller-controlled name resolution.
CREATE OR REPLACE FUNCTION auth_internal.is_admin(user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT coalesce($1 = auth.uid(), false) AND EXISTS (
    SELECT 1 FROM public.role_assignments AS ra
    WHERE ra.user_id = $1 AND ra.role = 'admin'::public.user_role
      AND ra.status = 'approved'
  );
$$;

CREATE OR REPLACE FUNCTION auth_internal.get_user_role(user_id uuid)
RETURNS public.user_role LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT ra.role FROM public.role_assignments AS ra
  WHERE $1 = auth.uid() AND ra.user_id = $1 AND ra.status = 'approved'
  ORDER BY CASE ra.role
    WHEN 'admin' THEN 5 WHEN 'coordinator' THEN 4 WHEN 'mentor' THEN 3
    WHEN 'guardian' THEN 2 WHEN 'student' THEN 1 ELSE 0 END DESC
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION auth_internal.get_student_school(student_user_id uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT sp.school_id FROM public.student_profiles AS sp
  WHERE $1 = auth.uid() AND sp.user_id = $1;
$$;

-- Legacy display helper only; do not use a single selected school for authorization.
CREATE OR REPLACE FUNCTION auth_internal.get_coordinator_school(coordinator_user_id uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT ca.school_id FROM public.coordinator_assignments AS ca
  WHERE $1 = auth.uid() AND ca.user_id = $1 AND ca.status = 'approved'
    AND EXISTS (SELECT 1 FROM public.role_assignments AS ra
      WHERE ra.user_id = $1 AND ra.role = 'coordinator'::public.user_role
        AND ra.status = 'approved')
  ORDER BY ca.assigned_at DESC NULLS LAST, ca.id
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION auth_internal.is_coordinator_for_school(p_school_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.role_assignments AS ra
    JOIN public.coordinator_assignments AS ca ON ca.user_id = ra.user_id
    WHERE ra.user_id = auth.uid() AND ra.role = 'coordinator'::public.user_role
      AND ra.status = 'approved' AND ca.status = 'approved'
      AND ca.school_id = p_school_id
  );
$$;

REVOKE ALL ON FUNCTION auth_internal.is_admin(uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION auth_internal.get_user_role(uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION auth_internal.get_student_school(uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION auth_internal.get_coordinator_school(uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION auth_internal.is_coordinator_for_school(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth_internal.is_admin(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION auth_internal.is_coordinator_for_school(uuid) TO authenticated;
-- The remaining legacy helpers are owner-only; no policy needs them.

-- Explicit grants: this project has default Data API exposure disabled.
REVOKE ALL ON TABLE public.schools, public.profiles, public.role_assignments,
  public.student_profiles, public.mentor_profiles, public.coordinator_assignments,
  public.guardian_student_links, public.consent_records FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.schools, public.profiles, public.role_assignments,
  public.student_profiles, public.mentor_profiles, public.coordinator_assignments,
  public.guardian_student_links, public.consent_records TO authenticated;

-- Only the necessary profile columns may be supplied or edited.
GRANT INSERT (id, email, full_name, avatar_url) ON public.profiles TO authenticated;
GRANT UPDATE (full_name, avatar_url) ON public.profiles TO authenticated;

-- Other identity, approval, school enrollment and consent writes are intentionally
-- not granted. Roles and school creation use narrowly authorized RPCs in 003.
-- Student/mentor onboarding RPCs must be added in a subsequent migration.

ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coordinator_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY schools_read_authenticated ON public.schools
  FOR SELECT TO authenticated USING (true);

CREATE POLICY profiles_read_own ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY profiles_read_admin ON public.profiles
  FOR SELECT TO authenticated USING (auth_internal.is_admin(auth.uid()));
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid() AND lower(email) = lower(auth.jwt() ->> 'email'));

CREATE POLICY role_assignments_read_own ON public.role_assignments
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY role_assignments_read_admin ON public.role_assignments
  FOR SELECT TO authenticated USING (auth_internal.is_admin(auth.uid()));

CREATE POLICY student_profiles_read_own ON public.student_profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY student_profiles_read_coordinator ON public.student_profiles
  FOR SELECT TO authenticated USING (auth_internal.is_coordinator_for_school(school_id));
CREATE POLICY student_profiles_read_admin ON public.student_profiles
  FOR SELECT TO authenticated USING (auth_internal.is_admin(auth.uid()));

CREATE POLICY mentor_profiles_read_own ON public.mentor_profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY mentor_profiles_read_admin ON public.mentor_profiles
  FOR SELECT TO authenticated USING (auth_internal.is_admin(auth.uid()));

CREATE POLICY coordinator_assignments_read_own ON public.coordinator_assignments
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY coordinator_assignments_read_admin ON public.coordinator_assignments
  FOR SELECT TO authenticated USING (auth_internal.is_admin(auth.uid()));

CREATE POLICY guardian_student_links_read_student ON public.guardian_student_links
  FOR SELECT TO authenticated USING (
    student_id IN (SELECT sp.id FROM public.student_profiles AS sp WHERE sp.user_id = auth.uid())
  );
CREATE POLICY guardian_student_links_read_guardian ON public.guardian_student_links
  FOR SELECT TO authenticated USING (guardian_id = auth.uid() AND verified IS TRUE);
CREATE POLICY guardian_student_links_read_admin ON public.guardian_student_links
  FOR SELECT TO authenticated USING (auth_internal.is_admin(auth.uid()));

CREATE POLICY consent_records_read_student ON public.consent_records
  FOR SELECT TO authenticated USING (
    student_id IN (SELECT sp.id FROM public.student_profiles AS sp WHERE sp.user_id = auth.uid())
  );
CREATE POLICY consent_records_read_guardian ON public.consent_records
  FOR SELECT TO authenticated USING (
    guardian_id = auth.uid() AND EXISTS (
      SELECT 1 FROM public.guardian_student_links AS gsl
      WHERE gsl.guardian_id = auth.uid()
        AND gsl.student_id = consent_records.student_id
        AND gsl.verified IS TRUE
    )
  );
CREATE POLICY consent_records_read_admin ON public.consent_records
  FOR SELECT TO authenticated USING (auth_internal.is_admin(auth.uid()));
-- No consent write policy or privilege until the real safeguarding workflow exists.
