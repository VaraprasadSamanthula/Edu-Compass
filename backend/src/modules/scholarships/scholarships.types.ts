export interface Scholarship {
  id: string
  scholarship_provider_id: string
  provider_name?: string
  name: string
  description?: string
  eligibility_criteria?: string
  amount: number
  application_deadline?: string
  award_frequency?: string
  benefits?: string
  application_link?: string
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface SavedScholarship {
  id: string
  user_id: string
  scholarship_id: string
  saved_at: string
  application_status?: 'interested' | 'applied' | 'awarded' | 'rejected'
  application_date?: string
  notes?: string
}

export interface ScholarshipListFilters {
  search?: string
  min_amount?: number
  max_amount?: number
  provider_id?: string
  limit?: number
  offset?: number
}

export interface ScholarshipApplication {
  scholarship_id: string
  status: 'interested' | 'applied' | 'awarded' | 'rejected'
  application_date?: string
  notes?: string
}
