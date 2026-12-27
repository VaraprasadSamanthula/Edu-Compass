-- Phase 3B: Assessment History Tracking
-- Tracks student career interest assessments and results

-- Assessment responses table (tracks what students answered)
CREATE TABLE assessment_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assessment_type VARCHAR(50) NOT NULL, -- 'career_interest', 'skill_matcher', etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Assessment metadata
  status VARCHAR(20) NOT NULL DEFAULT 'completed', -- 'draft', 'in_progress', 'completed'
  score INT, -- Computed score/recommendation strength (0-100)
  
  CONSTRAINT valid_assessment_type CHECK (assessment_type IN ('career_interest', 'skill_matcher', 'aptitude'))
);

-- Assessment response answers (individual question responses)
CREATE TABLE assessment_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessment_responses(id) ON DELETE CASCADE,
  question_id VARCHAR(100) NOT NULL, -- Identifier for the question
  answer_value TEXT NOT NULL, -- Answer value (could be choice, rating, text)
  answer_score INT, -- Score/weight for this answer
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Career recommendations based on assessments
CREATE TABLE assessment_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessment_responses(id) ON DELETE CASCADE,
  career_id UUID NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
  rank INT NOT NULL, -- Order of recommendation (1 = most relevant)
  match_score INT NOT NULL, -- Relevance score (0-100)
  reasoning TEXT, -- Brief explanation of why this career matches
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on assessment tables
ALTER TABLE assessment_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for assessment_responses
-- Students can only see their own assessments
CREATE POLICY "Students can view own assessments" ON assessment_responses
  FOR SELECT USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

-- Students can create their own assessments
CREATE POLICY "Students can create own assessments" ON assessment_responses
  FOR INSERT WITH CHECK (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

-- Students can update their own assessments
CREATE POLICY "Students can update own assessments" ON assessment_responses
  FOR UPDATE USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

-- Coordinators can view student assessments in their school
CREATE POLICY "Coordinators can view school assessments" ON assessment_responses
  FOR SELECT USING (
    get_user_role(auth.uid()) = 'coordinator' AND
    (SELECT school_id FROM student_profiles WHERE user_id = assessment_responses.user_id) = 
    get_coordinator_school(auth.uid())
  );

-- RLS Policies for assessment_answers
-- Students can view their own answers
CREATE POLICY "Students can view own answers" ON assessment_answers
  FOR SELECT USING (
    get_user_role(auth.uid()) = 'student' AND
    (SELECT user_id FROM assessment_responses WHERE id = assessment_id) = auth.uid()
  );

-- Students can insert their own answers
CREATE POLICY "Students can insert own answers" ON assessment_answers
  FOR INSERT WITH CHECK (
    get_user_role(auth.uid()) = 'student' AND
    (SELECT user_id FROM assessment_responses WHERE id = assessment_id) = auth.uid()
  );

-- RLS Policies for assessment_recommendations
-- Students can view recommendations for their assessments
CREATE POLICY "Students can view own recommendations" ON assessment_recommendations
  FOR SELECT USING (
    get_user_role(auth.uid()) = 'student' AND
    (SELECT user_id FROM assessment_responses WHERE id = assessment_id) = auth.uid()
  );

-- Create indexes for query performance
CREATE INDEX idx_assessment_responses_user_id ON assessment_responses(user_id);
CREATE INDEX idx_assessment_responses_created_at ON assessment_responses(created_at DESC);
CREATE INDEX idx_assessment_answers_assessment_id ON assessment_answers(assessment_id);
CREATE INDEX idx_assessment_recommendations_assessment_id ON assessment_recommendations(assessment_id);
CREATE INDEX idx_assessment_recommendations_career_id ON assessment_recommendations(career_id);
