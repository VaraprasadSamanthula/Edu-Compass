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
  
  -- Restrict status to enum-like values
  CONSTRAINT role_assignments_status_check CHECK (status IN ('pending', 'approved', 'rejected')),
  
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  assigned_by UUID,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_by) REFERENCES profiles(id) ON DELETE SET NULL,
  
  -- One assignment per role per user (prevents duplicate role applications)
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
  
  -- Restrict verification_status to enum-like values
  CONSTRAINT mentor_profiles_verification_status_check CHECK (
    verification_status IN ('pending', 'verified', 'rejected')
  ),
  
  verified_by UUID,
  verified_at TIMESTAMP WITH TIME ZONE,
  annual_renewal_due TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Prevent self-verification: verified_by cannot be the same user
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
  
  -- Restrict status to enum-like values
  CONSTRAINT coordinator_assignments_status_check CHECK (status IN ('pending', 'approved', 'rejected')),
  
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  approved_by UUID,
  approved_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (school_id) REFERENCES schools(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES profiles(id) ON DELETE SET NULL,
  
  -- Prevent self-approval
  CONSTRAINT coordinator_assignments_no_self_approve CHECK (approved_by IS NULL OR approved_by != user_id),
  
  -- One assignment per school per user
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
  
  -- Prevent self-verification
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
  
  -- Restrict to known consent types
  CONSTRAINT consent_records_type_check CHECK (consent_type IN ('mentorship', 'data_sharing', 'communication')),
  
  granted BOOLEAN NOT NULL DEFAULT false,
  granted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (guardian_id) REFERENCES profiles(id) ON DELETE SET NULL
);

CREATE INDEX idx_consent_records_student_id ON consent_records(student_id);
CREATE INDEX idx_consent_records_guardian_id ON consent_records(guardian_id);

