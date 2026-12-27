-- Phase 3C: Student Roadmaps and Career Planning
-- Tracks student career roadmaps and planned milestones

-- Student roadmaps (career goals and planning timeline)
CREATE TABLE student_roadmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  career_id UUID NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
  
  -- Roadmap details
  title VARCHAR(255) NOT NULL,
  description TEXT,
  selected_pathway_id UUID REFERENCES educational_pathways(id) ON DELETE SET NULL,
  
  -- Timeline
  start_date DATE,
  target_completion_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'planning', -- 'planning', 'active', 'paused', 'completed'
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_roadmap_status CHECK (status IN ('planning', 'active', 'paused', 'completed'))
);

-- Roadmap milestones (steps along the roadmap)
CREATE TABLE roadmap_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roadmap_id UUID NOT NULL REFERENCES student_roadmaps(id) ON DELETE CASCADE,
  
  -- Milestone details
  title VARCHAR(255) NOT NULL,
  description TEXT,
  milestone_type VARCHAR(50) NOT NULL, -- 'exam', 'coursework', 'skill', 'certificate', 'application'
  
  -- Timeline
  planned_start_date DATE,
  planned_completion_date DATE,
  actual_completion_date DATE,
  
  -- Progress tracking
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending', 'in_progress', 'completed', 'skipped'
  progress_percentage INT DEFAULT 0,
  
  -- Ordering
  display_order INT NOT NULL DEFAULT 0,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_milestone_type CHECK (milestone_type IN ('exam', 'coursework', 'skill', 'certificate', 'application', 'other')),
  CONSTRAINT valid_milestone_status CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
  CONSTRAINT valid_progress_percentage CHECK (progress_percentage >= 0 AND progress_percentage <= 100)
);

-- Milestone resources (links to resources, books, courses)
CREATE TABLE milestone_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  milestone_id UUID NOT NULL REFERENCES roadmap_milestones(id) ON DELETE CASCADE,
  
  -- Resource details
  title VARCHAR(255) NOT NULL,
  description TEXT,
  resource_type VARCHAR(50) NOT NULL, -- 'link', 'book', 'course', 'practice', 'video'
  url TEXT,
  
  -- Metadata
  is_free BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_resource_type CHECK (resource_type IN ('link', 'book', 'course', 'practice', 'video', 'article', 'other'))
);

-- Roadmap notes and progress updates
CREATE TABLE roadmap_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roadmap_id UUID NOT NULL REFERENCES student_roadmaps(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES roadmap_milestones(id) ON DELETE SET NULL,
  
  -- Note details
  content TEXT NOT NULL,
  note_type VARCHAR(20) DEFAULT 'general', -- 'reflection', 'challenge', 'achievement', 'question', 'general'
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_note_type CHECK (note_type IN ('reflection', 'challenge', 'achievement', 'question', 'general'))
);

-- Enable RLS on roadmap tables
ALTER TABLE student_roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmap_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestone_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmap_notes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for student_roadmaps
-- Students can only see their own roadmaps
CREATE POLICY "Students can view own roadmaps" ON student_roadmaps
  FOR SELECT USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

-- Students can create their own roadmaps
CREATE POLICY "Students can create roadmaps" ON student_roadmaps
  FOR INSERT WITH CHECK (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

-- Students can update their own roadmaps
CREATE POLICY "Students can update own roadmaps" ON student_roadmaps
  FOR UPDATE USING (
    get_user_role(auth.uid()) = 'student' AND user_id = auth.uid()
  );

-- Coordinators can view student roadmaps in their school
CREATE POLICY "Coordinators can view school roadmaps" ON student_roadmaps
  FOR SELECT USING (
    get_user_role(auth.uid()) = 'coordinator' AND
    (SELECT school_id FROM student_profiles WHERE user_id = student_roadmaps.user_id) = 
    get_coordinator_school(auth.uid())
  );

-- Mentors can view their mentee's roadmaps (if mentorship established)
CREATE POLICY "Mentors can view mentee roadmaps" ON student_roadmaps
  FOR SELECT USING (
    get_user_role(auth.uid()) = 'mentor' AND
    EXISTS (
      SELECT 1 FROM mentorships
      WHERE mentor_id = auth.uid() AND student_id = student_roadmaps.user_id
      AND status = 'active'
    )
  );

-- RLS Policies for roadmap_milestones
-- Students can view/update/insert their own roadmap milestones
CREATE POLICY "Students can manage own milestones" ON roadmap_milestones
  FOR ALL USING (
    get_user_role(auth.uid()) = 'student' AND
    (SELECT user_id FROM student_roadmaps WHERE id = roadmap_id) = auth.uid()
  );

-- Coordinators can view milestones for school students
CREATE POLICY "Coordinators can view school milestones" ON roadmap_milestones
  FOR SELECT USING (
    get_user_role(auth.uid()) = 'coordinator' AND
    (SELECT school_id FROM student_profiles WHERE user_id = (SELECT user_id FROM student_roadmaps WHERE id = roadmap_id)) = 
    get_coordinator_school(auth.uid())
  );

-- RLS Policies for milestone_resources
-- Students can view/insert resources for their milestones
CREATE POLICY "Students can manage own resources" ON milestone_resources
  FOR ALL USING (
    get_user_role(auth.uid()) = 'student' AND
    (SELECT user_id FROM student_roadmaps WHERE id = (SELECT roadmap_id FROM roadmap_milestones WHERE id = milestone_id)) = auth.uid()
  );

-- RLS Policies for roadmap_notes
-- Students can manage their own notes
CREATE POLICY "Students can manage own roadmap notes" ON roadmap_notes
  FOR ALL USING (
    get_user_role(auth.uid()) = 'student' AND
    (SELECT user_id FROM student_roadmaps WHERE id = roadmap_id) = auth.uid()
  );

-- Create indexes for query performance
CREATE INDEX idx_student_roadmaps_user_id ON student_roadmaps(user_id);
CREATE INDEX idx_student_roadmaps_career_id ON student_roadmaps(career_id);
CREATE INDEX idx_student_roadmaps_status ON student_roadmaps(status);
CREATE INDEX idx_roadmap_milestones_roadmap_id ON roadmap_milestones(roadmap_id);
CREATE INDEX idx_roadmap_milestones_status ON roadmap_milestones(status);
CREATE INDEX idx_milestone_resources_milestone_id ON milestone_resources(milestone_id);
CREATE INDEX idx_roadmap_notes_roadmap_id ON roadmap_notes(roadmap_id);
CREATE INDEX idx_roadmap_notes_milestone_id ON roadmap_notes(milestone_id);
