-- Phase 4B: Scholarship Finder
-- Tracks scholarships available to Indian students, with Andhra Pradesh focus

-- Scholarship providers
CREATE TABLE scholarship_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  website_url TEXT,
  contact_email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scholarships
CREATE TABLE scholarships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  
  -- Scholarship details
  provider_id UUID REFERENCES scholarship_providers(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  short_description TEXT,
  
  -- Scholarship type
  scholarship_type VARCHAR(50) NOT NULL, -- 'merit', 'need', 'category', 'women', 'disability', 'sports', 'subject'
  
  -- Eligibility
  min_percentage INT, -- Minimum percentage/marks required (if any)
  max_percentage INT, -- Maximum percentage for need-based
  
  -- Applicable to
  applicable_education_levels TEXT, -- 'diploma,ug,pg'
  applicable_states TEXT, -- Comma-separated states or 'all_india'
  applicable_categories TEXT, -- 'general,obc,sc,st,other'
  applicable_gender VARCHAR(50), -- 'any', 'female', 'male'
  applicable_pwd BOOLEAN DEFAULT FALSE, -- Persons with disability
  
  -- Scholarship amount
  award_amount INT NOT NULL, -- In INR per year/cycle
  award_type VARCHAR(50), -- 'full_tuition', 'partial_tuition', 'stipend', 'combined'
  number_of_scholarships INT, -- How many are available
  
  -- Application details
  application_deadline DATE,
  application_process TEXT, -- Brief description of how to apply
  application_url TEXT,
  
  -- Requirements
  additional_requirements TEXT, -- Essay, interview, etc.
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  year_applicable INT, -- 2024, 2025, etc. (if specific year)
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_scholarship_type CHECK (scholarship_type IN ('merit', 'need', 'category', 'women', 'disability', 'sports', 'subject', 'other')),
  CONSTRAINT valid_award_type CHECK (award_type IN ('full_tuition', 'partial_tuition', 'stipend', 'combined', 'other')),
  CONSTRAINT valid_gender CHECK (applicable_gender IN ('any', 'female', 'male'))
);

-- User's saved/bookmarked scholarships
CREATE TABLE saved_scholarships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scholarship_id UUID NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
  
  -- Application tracking
  application_status VARCHAR(50) DEFAULT 'bookmarked', -- 'bookmarked', 'applied', 'selected', 'rejected', 'withdrawn'
  application_date DATE,
  result_date DATE,
  notes TEXT,
  
  saved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT unique_user_scholarship UNIQUE(user_id, scholarship_id),
  CONSTRAINT valid_application_status CHECK (application_status IN ('bookmarked', 'applied', 'selected', 'rejected', 'withdrawn'))
);

-- Scholarship eligibility criteria (more detailed than above)
CREATE TABLE scholarship_criteria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scholarship_id UUID NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
  
  criteria_type VARCHAR(100) NOT NULL, -- 'income', 'caste', 'disability', 'institution', 'subject', etc.
  criteria_value TEXT NOT NULL, -- JSON or text value
  description TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scholarship benefits (what's included)
CREATE TABLE scholarship_benefits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scholarship_id UUID NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
  
  benefit_type VARCHAR(100) NOT NULL, -- 'tuition_waiver', 'monthly_stipend', 'hostel_support', etc.
  benefit_description TEXT,
  benefit_amount INT, -- Amount in INR if applicable
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on scholarship tables
ALTER TABLE scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_scholarships ENABLE ROW LEVEL SECURITY;

-- RLS Policies for scholarships
-- Everyone can view active scholarships
CREATE POLICY "Anyone can view active scholarships" ON scholarships
  FOR SELECT USING (is_active = TRUE);

-- RLS Policies for saved_scholarships
-- Students can only manage their own saved scholarships
CREATE POLICY "Students can view own saved scholarships" ON saved_scholarships
  FOR SELECT USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

CREATE POLICY "Students can bookmark scholarships" ON saved_scholarships
  FOR INSERT WITH CHECK (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

CREATE POLICY "Students can update scholarship applications" ON saved_scholarships
  FOR UPDATE USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

CREATE POLICY "Students can remove saved scholarships" ON saved_scholarships
  FOR DELETE USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

-- Create indexes
CREATE INDEX idx_scholarships_scholarship_type ON scholarships(scholarship_type);
CREATE INDEX idx_scholarships_is_active ON scholarships(is_active);
CREATE INDEX idx_scholarships_application_deadline ON scholarships(application_deadline);
CREATE INDEX idx_saved_scholarships_user_id ON saved_scholarships(user_id);
CREATE INDEX idx_saved_scholarships_scholarship_id ON saved_scholarships(scholarship_id);
CREATE INDEX idx_saved_scholarships_application_status ON saved_scholarships(application_status);
CREATE INDEX idx_scholarship_criteria_scholarship_id ON scholarship_criteria(scholarship_id);
CREATE INDEX idx_scholarship_benefits_scholarship_id ON scholarship_benefits(scholarship_id);

-- View: scholarships applicable to a student based on education level and state
CREATE VIEW applicable_scholarships AS
SELECT 
  s.*,
  CASE 
    WHEN s.min_percentage IS NOT NULL THEN 
      (s.min_percentage + COALESCE(s.max_percentage, 100)) / 2
    ELSE NULL
  END as average_requirement
FROM scholarships s
WHERE s.is_active = TRUE;

-- Note: Student filtering would happen server-side based on:
-- - Education level (diploma, UG, PG)
-- - State (Andhra Pradesh, all India)
-- - Category (SC, ST, OBC, General, etc.)
-- - Gender
-- - PWD status
-- - Percentage/marks
