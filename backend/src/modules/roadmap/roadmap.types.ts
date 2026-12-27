import { z } from 'zod'

export type RoadmapStatus = 'planning' | 'active' | 'paused' | 'completed'
export type MilestoneStatus = 'pending' | 'in_progress' | 'completed' | 'skipped'

export interface Roadmap {
  id: string
  user_id: string
  career_id: string
  career_title: string
  title: string
  description?: string
  selected_pathway_id?: string
  start_date?: string
  target_completion_date?: string
  status: RoadmapStatus
  created_at: string
  updated_at: string
  milestones?: Milestone[]
}

export interface Milestone {
  id: string
  roadmap_id: string
  title: string
  description?: string
  milestone_type: 'exam' | 'coursework' | 'skill' | 'certificate' | 'application' | 'other'
  planned_start_date?: string
  planned_completion_date?: string
  actual_completion_date?: string
  status: MilestoneStatus
  progress_percentage: number
  display_order: number
  created_at: string
  updated_at: string
  resources?: RoadmapResource[]
}

export interface RoadmapResource {
  id: string
  milestone_id: string
  title: string
  description?: string
  resource_type: 'link' | 'book' | 'course' | 'practice' | 'video' | 'article' | 'other'
  url?: string
  is_free: boolean
  created_at: string
}

export interface RoadmapNote {
  id: string
  roadmap_id: string
  milestone_id?: string
  content: string
  note_type: 'reflection' | 'challenge' | 'achievement' | 'question' | 'general'
  created_at: string
  updated_at: string
}

// Zod schemas
export const createRoadmapSchema = z.object({
  career_id: z.string().uuid(),
  selected_pathway_id: z.string().uuid().optional(),
  title: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  start_date: z.string().date().optional(),
  target_completion_date: z.string().date().optional(),
})

export const updateRoadmapSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  status: z.enum(['planning', 'active', 'paused', 'completed']).optional(),
  target_completion_date: z.string().date().optional(),
})

export const createMilestoneSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  milestone_type: z.enum(['exam', 'coursework', 'skill', 'certificate', 'application', 'other']),
  planned_start_date: z.string().date().optional(),
  planned_completion_date: z.string().date().optional(),
  display_order: z.number().int().min(0),
})

export const updateMilestoneSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  status: z.enum(['pending', 'in_progress', 'completed', 'skipped']).optional(),
  progress_percentage: z.number().int().min(0).max(100).optional(),
  planned_completion_date: z.string().date().optional(),
  actual_completion_date: z.string().date().optional(),
})

export type CreateRoadmapRequest = z.infer<typeof createRoadmapSchema>
export type UpdateRoadmapRequest = z.infer<typeof updateRoadmapSchema>
export type CreateMilestoneRequest = z.infer<typeof createMilestoneSchema>
export type UpdateMilestoneRequest = z.infer<typeof updateMilestoneSchema>
