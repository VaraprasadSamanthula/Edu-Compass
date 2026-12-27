export interface StudentOnboardingData {
  school_id: string
  class_level: string
}

export interface MentorOnboardingData {
  specializations: string[]
  years_of_experience: number
  bio?: string
}

export interface OnboardingResponse {
  success: boolean
  message: string
  data?: unknown
}
