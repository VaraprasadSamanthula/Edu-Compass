import { z } from 'zod'

// Assessment age group definitions
export type EducationStage = 'class_8_9' | 'class_10' | 'class_11_12'

// Question types
export type QuestionType = 'single_choice' | 'multiple_choice' | 'rating_scale'

// Assessment response status
export type AssessmentStatus = 'draft' | 'in_progress' | 'completed'

// Question interface
export interface AssessmentQuestion {
  id: string
  question_text: string
  question_type: QuestionType
  applicable_stages: EducationStage[]
  options?: string[] // For choice questions
  scale_min?: number // For rating scale (1-5 typical)
  scale_max?: number
  skill_weights?: Record<string, number> // Maps skill_name -> weight
  interest_weights?: Record<string, number>
}

// Assessment questionnaire for a stage
export interface Questionnaire {
  stage: EducationStage
  title: string
  description: string
  questions: AssessmentQuestion[]
  total_questions: number
}

// User answer
export interface StudentAnswer {
  question_id: string
  answer_value: string | string[] | number // Choice, multiple choices, or rating
  answer_score?: number
}

// Recommendation result
export interface CareerRecommendation {
  career_id: string
  career_title: string
  match_score: number // 0-100
  matching_interests: string[]
  matching_skills: string[]
  reasoning: string
  rank: number
}

// Assessment result
export interface AssessmentResult {
  id: string
  user_id: string
  assessment_type: string
  status: AssessmentStatus
  score: number
  recommendations: CareerRecommendation[]
  created_at: string
  updated_at: string
}

// Zod validation schemas
export const submitAssessmentSchema = z.object({
  education_stage: z.enum(['class_8_9', 'class_10', 'class_11_12']),
  answers: z.array(
    z.object({
      question_id: z.string().uuid(),
      answer_value: z.union([z.string(), z.array(z.string()), z.number()]),
    })
  ),
})

export type SubmitAssessmentRequest = z.infer<typeof submitAssessmentSchema>
