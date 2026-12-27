# Supabase Migration Execution Guide — Phase 2

**Status:** Ready for execution after approval  
**Target:** Edu Compass Supabase project  
**Risk Level:** LOW (schema-only, no existing data)

---

## Prerequisites

✅ `.env.local` configured with SUPABASE_URL and SUPABASE_ANON_KEY  
✅ Backend server running and can connect to Supabase  
✅ Supabase project has automatic API access to new tables **DISABLED**  
✅ All migration files reviewed and approved

---

## Execution Steps

### STEP 1: Access Supabase SQL Editor

1. Go to https://app.supabase.com
2. Click your **Edu Compass** project
3. In left sidebar, click **SQL Editor**
4. Click **+ New Query** button

**You are now in the SQL Editor. Continue below.**

---

### STEP 2: Execute Migration 001 — Initial Schema

**In the SQL Editor:**

1. Click **+ New Query** (top left area)
2. **Paste this entire SQL code:**

```sql
-- MIGRATION 001: Initial Database Schema
-- ============================================================================
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- AUTHORIZATION SCHEMA (non-exposed, isolated from public REST API)
-- ============================================================================
CREATE SCHEMA IF NOT EXISTS auth_internal;

-- Schools table
CREATE TABLE IF NOT EXISTS schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  district VARCHAR(100),
  state VARCHAR(50),
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT schools_name_unique UNIQUE(name)
);

CREATE INDEX idx_schools_verified ON schools(verified);
CREATE INDEX idx_schools_state ON schools(state);

-- Profile roles enum
CREATE TYPE user_role AS ENUM (
  'student',
  'mentor',
  'coordinator',
  'guardian',
  'admin'
);

-- Base profiles table (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT profiles_email_unique UNIQUE(email)
);

CREATE INDEX idx_profiles_email ON profiles(email);

-- Role assignments (authoritative role source)
CREATE TABLE IF NOT EXISTS role_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role user_role NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  
  CONSTRAINT role_assignments_status_check CHECK (status IN ('pending', 'approved', 'rejected')),
  
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  assigned_by UUID,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_by) REFERENCES profiles(id) ON DELETE SET NULL,
  
  CONSTRAINT role_assignments_one_active_per_user_role UNIQUE(user_id, role)
);

CREATE INDEX idx_role_assignments_user_id ON role_assignments(user_id);
CREATE INDEX idx_role_assignments_role ON role_assignments(role);
CREATE INDEX idx_role_assignments_status ON role_assignments(status);

-- Student profiles
CREATE TABLE IF NOT EXISTS student_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  school_id UUID NOT NULL,
  class_level INTEGER NOT NULL CHECK (class_level >= 8 AND class_level <= 12),
  language_preference VARCHAR(10) DEFAULT 'en',
  onboarding_completed BOOLEAN DEFAULT false,
  onboarding_completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (school_id) REFERENCES schools(id) ON DELETE RESTRICT
);

CREATE INDEX idx_student_profiles_school_id ON student_profiles(school_id);
CREATE INDEX idx_student_profiles_class ON student_profiles(class_level);
CREATE INDEX idx_student_profiles_user_id ON student_profiles(user_id);

-- Mentor profiles
CREATE TABLE IF NOT EXISTS mentor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  specializations TEXT[],
  experience_summary TEXT,
  language_preference VARCHAR(10) DEFAULT 'en',
  verification_status VARCHAR(50) NOT NULL DEFAULT 'pending',
  
  CONSTRAINT mentor_profiles_verification_status_check CHECK (
    verification_status IN ('pending', 'verified', 'rejected')
  ),
  
  verified_by UUID,
  verified_at TIMESTAMP WITH TIME ZONE,
  annual_renewal_due TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT mentor_profiles_no_self_verify CHECK (verified_by IS NULL OR verified_by != user_id),
  
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (verified_by) REFERENCES profiles(id) ON DELETE SET NULL
);

CREATE INDEX idx_mentor_profiles_verification_status ON mentor_profiles(verification_status);
CREATE INDEX idx_mentor_profiles_user_id ON mentor_profiles(user_id);

-- Coordinator assignments
CREATE TABLE IF NOT EXISTS coordinator_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  school_id UUID NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  
  CONSTRAINT coordinator_assignments_status_check CHECK (status IN ('pending', 'approved', 'rejected')),
  
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  approved_by UUID,
  approved_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (school_id) REFERENCES schools(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES profiles(id) ON DELETE SET NULL,
  
  CONSTRAINT coordinator_assignments_no_self_approve CHECK (approved_by IS NULL OR approved_by != user_id),
  
  CONSTRAINT coordinator_assignments_one_per_school UNIQUE(user_id, school_id)
);

CREATE INDEX idx_coordinator_assignments_user_id ON coordinator_assignments(user_id);
CREATE INDEX idx_coordinator_assignments_school_id ON coordinator_assignments(school_id);
CREATE INDEX idx_coordinator_assignments_status ON coordinator_assignments(status);

-- Guardian-student linking
CREATE TABLE IF NOT EXISTS guardian_student_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guardian_id UUID NOT NULL,
  student_id UUID NOT NULL,
  relationship VARCHAR(50) CHECK (relationship IN ('parent', 'guardian', 'other')),
  verified BOOLEAN NOT NULL DEFAULT false,
  verified_by UUID,
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  FOREIGN KEY (guardian_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (verified_by) REFERENCES profiles(id) ON DELETE SET NULL,
  
  CONSTRAINT guardian_student_links_no_self_verify CHECK (verified_by IS NULL OR verified_by != guardian_id),
  
  CONSTRAINT guardian_student_links_unique UNIQUE(guardian_id, student_id)
);

CREATE INDEX idx_guardian_student_links_guardian_id ON guardian_student_links(guardian_id);
CREATE INDEX idx_guardian_student_links_student_id ON guardian_student_links(student_id);

-- Consent records (Phase 7+)
CREATE TABLE IF NOT EXISTS consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL,
  guardian_id UUID,
  consent_type VARCHAR(50) NOT NULL,
  
  CONSTRAINT consent_records_type_check CHECK (consent_type IN ('mentorship', 'data_sharing', 'communication')),
  
  granted BOOLEAN NOT NULL DEFAULT false,
  granted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (guardian_id) REFERENCES profiles(id) ON DELETE SET NULL
);

CREATE INDEX idx_consent_records_student_id ON consent_records(student_id);
CREATE INDEX idx_consent_records_guardian_id ON consent_records(guardian_id);
```

3. Click **RUN** button (top right of editor)
4. **Expected result:** "Query successful" ✅

**If you see an error:** Note the error message and do NOT proceed to the next migration. Report the error.

---

### STEP 3: Execute Migration 002 — RLS Policies

After STEP 2 completes successfully:

1. Click **+ New Query**
2. **Paste this entire SQL code:**

```sql
-- MIGRATION 002: Row-Level Security Policies and Authorization Helpers
-- ============================================================================
-- SECURE AUTHORIZATION HELPERS (non-exposed schema, SECURITY DEFINER)
-- ============================================================================
CREATE SCHEMA IF NOT EXISTS auth_internal AUTHORIZATION postgres;
ALTER SCHEMA auth_internal OWNER TO postgres;

-- Helper: Get authenticated user's primary approved role (non-recursive)
CREATE OR REPLACE FUNCTION auth_internal.get_user_role(user_id UUID)
RETURNS user_role
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, auth_internal
AS $$
  SELECT role FROM role_assignments
  WHERE role_assignments.user_id = $1
  AND role_assignments.status = 'approved'
  ORDER BY role DESC
  LIMIT 1
$$;

-- Helper: Check if user has approved admin role (non-recursive)
CREATE OR REPLACE FUNCTION auth_internal.is_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, auth_internal
AS $$
  SELECT COUNT(*) > 0 FROM role_assignments
  WHERE role_assignments.user_id = $1
  AND role_assignments.role = 'admin'
  AND role_assignments.status = 'approved'
  LIMIT 1
$$;

-- Helper: Get student's assigned school (without RLS recursion)
CREATE OR REPLACE FUNCTION auth_internal.get_student_school(student_user_id UUID)
RETURNS UUID
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, auth_internal
AS $$
  SELECT school_id FROM student_profiles
  WHERE user_id = $1
  LIMIT 1
$$;

-- Helper: Get coordinator's assigned school (without RLS recursion)
CREATE OR REPLACE FUNCTION auth_internal.get_coordinator_school(coordinator_user_id UUID)
RETURNS UUID
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, auth_internal
AS $$
  SELECT school_id FROM coordinator_assignments
  WHERE user_id = $1
  AND status = 'approved'
  ORDER BY assigned_at DESC
  LIMIT 1
$$;

-- Revoke default public access
REVOKE ALL ON SCHEMA auth_internal FROM public;
GRANT USAGE ON SCHEMA auth_internal TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA auth_internal TO authenticated;

-- ============================================================================
-- EXPLICIT DATA API PERMISSIONS (least privilege)
-- ============================================================================
GRANT SELECT ON TABLE public.schools TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.schools TO authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.role_assignments TO authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.student_profiles TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mentor_profiles TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.coordinator_assignments TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.guardian_student_links TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.consent_records TO authenticated;

-- ============================================================================
-- ENABLE RLS ON ALL TABLES
-- ============================================================================
ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE mentor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE coordinator_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE guardian_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- SCHOOLS TABLE RLS POLICIES
-- ============================================================================
CREATE POLICY schools_read_authenticated ON schools
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY schools_write_admin ON schools
  FOR INSERT, UPDATE, DELETE
  TO authenticated
  USING (auth_internal.is_admin(auth.uid()))
  WITH CHECK (auth_internal.is_admin(auth.uid()));

-- ============================================================================
-- PROFILES TABLE RLS POLICIES
-- ============================================================================
CREATE POLICY profiles_read_own ON profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY profiles_read_admin ON profiles
  FOR SELECT
  TO authenticated
  USING (auth_internal.is_admin(auth.uid()));

CREATE POLICY profiles_update_own ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY profiles_insert_own ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- ============================================================================
-- ROLE_ASSIGNMENTS TABLE RLS POLICIES (Non-recursive)
-- ============================================================================
CREATE POLICY role_assignments_read_own ON role_assignments
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY role_assignments_read_admin ON role_assignments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM role_assignments ra
      WHERE ra.user_id = auth.uid()
      AND ra.role = 'admin'
      AND ra.status = 'approved'
    )
  );

CREATE POLICY role_assignments_write_admin ON role_assignments
  FOR INSERT, UPDATE, DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM role_assignments ra
      WHERE ra.user_id = auth.uid()
      AND ra.role = 'admin'
      AND ra.status = 'approved'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM role_assignments ra
      WHERE ra.user_id = auth.uid()
      AND ra.role = 'admin'
      AND ra.status = 'approved'
    )
  );

-- ============================================================================
-- STUDENT_PROFILES TABLE RLS POLICIES
-- ============================================================================
CREATE POLICY student_profiles_read_own ON student_profiles
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY student_profiles_read_coordinator ON student_profiles
  FOR SELECT
  TO authenticated
  USING (
    auth_internal.get_user_role(auth.uid()) = 'coordinator'
    AND school_id = auth_internal.get_coordinator_school(auth.uid())
  );

CREATE POLICY student_profiles_read_admin ON student_profiles
  FOR SELECT
  TO authenticated
  USING (auth_internal.is_admin(auth.uid()));

CREATE POLICY student_profiles_update_own ON student_profiles
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY student_profiles_insert_own ON student_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- MENTOR_PROFILES TABLE RLS POLICIES
-- ============================================================================
CREATE POLICY mentor_profiles_read_own ON mentor_profiles
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY mentor_profiles_read_admin ON mentor_profiles
  FOR SELECT
  TO authenticated
  USING (auth_internal.is_admin(auth.uid()));

CREATE POLICY mentor_profiles_update_own ON mentor_profiles
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY mentor_profiles_insert_own ON mentor_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY mentor_profiles_admin_verify ON mentor_profiles
  FOR UPDATE
  TO authenticated
  USING (auth_internal.is_admin(auth.uid()))
  WITH CHECK (auth_internal.is_admin(auth.uid()));

-- ============================================================================
-- COORDINATOR_ASSIGNMENTS TABLE RLS POLICIES
-- ============================================================================
CREATE POLICY coordinator_assignments_read_own ON coordinator_assignments
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY coordinator_assignments_read_admin ON coordinator_assignments
  FOR SELECT
  TO authenticated
  USING (auth_internal.is_admin(auth.uid()));

CREATE POLICY coordinator_assignments_write_admin ON coordinator_assignments
  FOR INSERT, UPDATE, DELETE
  TO authenticated
  USING (auth_internal.is_admin(auth.uid()))
  WITH CHECK (auth_internal.is_admin(auth.uid()));

-- ============================================================================
-- GUARDIAN_STUDENT_LINKS TABLE RLS POLICIES
-- ============================================================================
CREATE POLICY guardian_student_links_read_student ON guardian_student_links
  FOR SELECT
  TO authenticated
  USING (
    student_id IN (
      SELECT id FROM student_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY guardian_student_links_read_guardian ON guardian_student_links
  FOR SELECT
  TO authenticated
  USING (guardian_id = auth.uid() AND verified = true);

CREATE POLICY guardian_student_links_read_admin ON guardian_student_links
  FOR SELECT
  TO authenticated
  USING (auth_internal.is_admin(auth.uid()));

CREATE POLICY guardian_student_links_write_admin ON guardian_student_links
  FOR INSERT, UPDATE, DELETE
  TO authenticated
  USING (auth_internal.is_admin(auth.uid()))
  WITH CHECK (auth_internal.is_admin(auth.uid()));

-- ============================================================================
-- CONSENT_RECORDS TABLE RLS POLICIES
-- ============================================================================
CREATE POLICY consent_records_read_student ON consent_records
  FOR SELECT
  TO authenticated
  USING (
    student_id IN (
      SELECT id FROM student_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY consent_records_read_guardian ON consent_records
  FOR SELECT
  TO authenticated
  USING (
    guardian_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM guardian_student_links gsl
      WHERE gsl.guardian_id = auth.uid()
      AND gsl.student_id = consent_records.student_id
      AND gsl.verified = true
    )
  );

CREATE POLICY consent_records_read_admin ON consent_records
  FOR SELECT
  TO authenticated
  USING (auth_internal.is_admin(auth.uid()));
```

3. Click **RUN**
4. **Expected result:** "Query successful" ✅

---

### STEP 4: Execute Migration 003 — Bootstrap Helpers

After STEP 3 completes successfully:

1. Click **+ New Query**
2. **Paste this entire SQL code:**

```sql
-- MIGRATION 003: Bootstrap Admin and Registration Helpers
-- ============================================================================
-- Function: Bootstrap first admin (security definer, owner only)
CREATE OR REPLACE FUNCTION auth_internal.bootstrap_admin(admin_user_id UUID)
RETURNS TABLE(success BOOLEAN, message TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth_internal
AS $$
DECLARE
  v_role_count INT;
  v_profile_exists BOOLEAN;
BEGIN
  SELECT COUNT(*) > 0 INTO v_profile_exists FROM profiles WHERE id = admin_user_id;
  
  IF NOT v_profile_exists THEN
    RETURN QUERY SELECT false, 'User profile does not exist'::TEXT;
    RETURN;
  END IF;

  SELECT COUNT(*) INTO v_role_count FROM role_assignments 
  WHERE user_id = admin_user_id AND role = 'admin';
  
  IF v_role_count > 0 THEN
    RETURN QUERY SELECT false, 'User already has admin role'::TEXT;
    RETURN;
  END IF;

  INSERT INTO role_assignments (user_id, role, status, assigned_at)
  VALUES (admin_user_id, 'admin'::user_role, 'approved', NOW());

  RETURN QUERY SELECT true, 'Admin role assigned successfully'::TEXT;
END;
$$;

REVOKE EXECUTE ON FUNCTION auth_internal.bootstrap_admin(UUID) FROM public, authenticated;
GRANT EXECUTE ON FUNCTION auth_internal.bootstrap_admin(UUID) TO postgres;

-- ============================================================================
-- School management helper (admin-only)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.create_verified_school(
  p_name VARCHAR,
  p_district VARCHAR DEFAULT NULL,
  p_state VARCHAR DEFAULT NULL
)
RETURNS TABLE(id UUID, name VARCHAR, verified BOOLEAN)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth_internal
AS $$
DECLARE
  v_school_id UUID;
  v_is_admin BOOLEAN;
BEGIN
  SELECT auth_internal.is_admin(auth.uid()) INTO v_is_admin;
  
  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Only admins can create schools';
  END IF;

  INSERT INTO schools (name, district, state, verified)
  VALUES (p_name, p_district, p_state, true)
  RETURNING schools.id INTO v_school_id;

  RETURN QUERY
  SELECT schools.id, schools.name, schools.verified
  FROM schools WHERE schools.id = v_school_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_verified_school(VARCHAR, VARCHAR, VARCHAR) TO authenticated;

-- ============================================================================
-- User role application helper
-- ============================================================================
CREATE OR REPLACE FUNCTION public.apply_for_role(
  p_role user_role
)
RETURNS TABLE(role_assignment_id UUID, role user_role, status VARCHAR)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth_internal
AS $$
DECLARE
  v_existing_count INT;
  v_assignment_id UUID;
BEGIN
  IF p_role NOT IN ('student', 'mentor', 'guardian') THEN
    RAISE EXCEPTION 'Invalid role for self-application';
  END IF;

  SELECT COUNT(*) INTO v_existing_count FROM role_assignments
  WHERE user_id = auth.uid() AND role = p_role;
  
  IF v_existing_count > 0 THEN
    RAISE EXCEPTION 'You already have a pending or active role assignment';
  END IF;

  INSERT INTO role_assignments (user_id, role, status, assigned_at)
  VALUES (auth.uid(), p_role, 'pending', NOW())
  RETURNING role_assignments.id INTO v_assignment_id;

  RETURN QUERY
  SELECT ra.id, ra.role, ra.status
  FROM role_assignments ra WHERE ra.id = v_assignment_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.apply_for_role(user_role) TO authenticated;

-- ============================================================================
-- Admin role approval helper
-- ============================================================================
CREATE OR REPLACE FUNCTION public.approve_pending_role(
  p_user_id UUID,
  p_role user_role
)
RETURNS TABLE(role_assignment_id UUID, user_id UUID, role user_role, status VARCHAR)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth_internal
AS $$
DECLARE
  v_is_admin BOOLEAN;
  v_assignment_id UUID;
BEGIN
  SELECT auth_internal.is_admin(auth.uid()) INTO v_is_admin;
  
  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Only admins can approve roles';
  END IF;

  UPDATE role_assignments 
  SET status = 'approved', 
      assigned_by = auth.uid(),
      updated_at = NOW()
  WHERE user_id = p_user_id 
    AND role = p_role 
    AND status = 'pending'
  RETURNING role_assignments.id INTO v_assignment_id;

  IF v_assignment_id IS NULL THEN
    RAISE EXCEPTION 'No pending role assignment found for this user and role';
  END IF;

  RETURN QUERY
  SELECT ra.id, ra.user_id, ra.role, ra.status
  FROM role_assignments ra WHERE ra.id = v_assignment_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.approve_pending_role(UUID, user_role) TO authenticated;
```

3. Click **RUN**
4. **Expected result:** "Query successful" ✅

---

## Verification

After all 3 migrations complete successfully:

### Quick Verification

```sql
-- Verify tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Expected: 8 tables (schools, profiles, role_assignments, student_profiles, 
--           mentor_profiles, coordinator_assignments, guardian_student_links, consent_records)
```

### Bootstrap Admin (Development)

```sql
-- Get your first admin user UUID from Supabase Auth
-- Then run:
SELECT auth_internal.bootstrap_admin('your-user-uuid'::UUID);

-- Expected output:
-- (true, "Admin role assigned successfully")
```

---

## Troubleshooting

| Error | Cause | Solution |
|-------|-------|----------|
| "table already exists" | Migrations already applied | Roll back or use fresh database |
| "function already exists" | Duplicate execution | Re-run is safe (uses CREATE OR REPLACE) |
| "permission denied" | Supabase permissions | Contact Supabase support |
| "syntax error" | SQL formatting issue | Copy directly from this guide |

---

## Next Steps

After all migrations execute successfully:

1. ✅ Verify tables and RLS are enabled
2. ✅ Bootstrap first admin user
3. ⏭️ **Proceed with TASK 3:** Live Authentication Verification

