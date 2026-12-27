-- Phase 4A: Institution Explorer
-- Tracks educational institutions (colleges, polytechnics, ITIs) relevant to Andhra Pradesh

-- Institution types
CREATE TABLE institution_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE, -- 'engineering_college', 'iti', 'polytechnic', 'university'
  description TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Institutions
CREATE TABLE institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  
  -- Institution details
  institution_type_id UUID NOT NULL REFERENCES institution_types(id),
  affiliation VARCHAR(100), -- 'JNTU', 'AICTE', 'State Board', etc.
  
  -- Location (Andhra Pradesh focused)
  city VARCHAR(100) NOT NULL,
  district VARCHAR(100) NOT NULL,
  state VARCHAR(100) DEFAULT 'Andhra Pradesh',
  address TEXT,
  
  -- Contact information
  phone VARCHAR(20),
  email VARCHAR(255),
  website_url TEXT,
  
  -- Governance
  is_government BOOLEAN NOT NULL DEFAULT TRUE, -- TRUE for govt, FALSE for private
  nba_accredited BOOLEAN DEFAULT FALSE, -- NBA accreditation status
  nirf_ranked BOOLEAN DEFAULT FALSE, -- NIRF ranking status
  
  -- Programs available (comma-separated for now, could be separate table)
  programs TEXT, -- e.g., 'B.Tech,M.Tech'
  
  -- Affordability information
  average_fees INT, -- Annual fees in INR (0 for free govt institutions)
  scholarship_opportunities BOOLEAN DEFAULT FALSE,
  
  -- Metadata
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Institution specializations/departments
CREATE TABLE institution_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  
  -- Program details
  name VARCHAR(255) NOT NULL, -- 'B.Tech Computer Science', 'Diploma in Electrical'
  code VARCHAR(100), -- Program code if available
  level VARCHAR(50) NOT NULL, -- 'diploma', 'ug', 'pg', 'vocational'
  
  -- Program metadata
  duration_years INT,
  intake_capacity INT,
  eligibility_criteria TEXT,
  
  -- Affordability
  annual_fees INT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_program_level CHECK (level IN ('diploma', 'ug', 'pg', 'vocational', 'certificate'))
);

-- Institution ratings and reviews (crowd-sourced)
CREATE TABLE institution_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Review details
  title VARCHAR(255),
  content TEXT NOT NULL,
  rating INT NOT NULL, -- 1-5 star rating
  
  -- Review aspects
  academics_rating INT,
  facilities_rating INT,
  placement_rating INT,
  
  -- Review metadata
  is_verified_student BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_rating CHECK (rating >= 1 AND rating <= 5),
  CONSTRAINT valid_aspect_rating CHECK (academics_rating IS NULL OR (academics_rating >= 1 AND academics_rating <= 5))
);

-- User's saved institutions (bookmarks)
CREATE TABLE saved_institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  saved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT unique_user_institution UNIQUE(user_id, institution_id)
);

-- Enable RLS on institution tables
ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE institution_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE institution_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_institutions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for institutions
-- Everyone can view published institutions
CREATE POLICY "Anyone can view published institutions" ON institutions
  FOR SELECT USING (is_published = TRUE);

-- RLS Policies for institution_programs
-- Everyone can view programs for published institutions
CREATE POLICY "Anyone can view programs for published institutions" ON institution_programs
  FOR SELECT USING (
    (SELECT is_published FROM institutions WHERE id = institution_id) = TRUE
  );

-- RLS Policies for institution_reviews
-- Anyone can view reviews for published institutions
CREATE POLICY "Anyone can view reviews" ON institution_reviews
  FOR SELECT USING (
    (SELECT is_published FROM institutions WHERE id = institution_id) = TRUE
  );

-- Students can create reviews
CREATE POLICY "Students can create reviews" ON institution_reviews
  FOR INSERT WITH CHECK (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

-- Students can update/delete their own reviews
CREATE POLICY "Students can update own reviews" ON institution_reviews
  FOR UPDATE USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

CREATE POLICY "Students can delete own reviews" ON institution_reviews
  FOR DELETE USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

-- RLS Policies for saved_institutions
-- Students can only manage their own saved institutions
CREATE POLICY "Students can view own saved institutions" ON saved_institutions
  FOR SELECT USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

CREATE POLICY "Students can save institutions" ON saved_institutions
  FOR INSERT WITH CHECK (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

CREATE POLICY "Students can unsave institutions" ON saved_institutions
  FOR DELETE USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

-- Create indexes
CREATE INDEX idx_institutions_city ON institutions(city);
CREATE INDEX idx_institutions_district ON institutions(district);
CREATE INDEX idx_institutions_is_government ON institutions(is_government);
CREATE INDEX idx_institutions_is_published ON institutions(is_published);
CREATE INDEX idx_institution_programs_institution_id ON institution_programs(institution_id);
CREATE INDEX idx_institution_reviews_institution_id ON institution_reviews(institution_id);
CREATE INDEX idx_institution_reviews_user_id ON institution_reviews(user_id);
CREATE INDEX idx_institution_reviews_rating ON institution_reviews(rating DESC);
CREATE INDEX idx_saved_institutions_user_id ON saved_institutions(user_id);
CREATE INDEX idx_saved_institutions_institution_id ON saved_institutions(institution_id);
