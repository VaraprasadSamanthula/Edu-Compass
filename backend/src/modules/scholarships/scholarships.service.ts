import { getSupabaseClient } from '../../integrations/supabase'
import { AppError } from '../../utils/errors'
import logger from '../../utils/logger'
import type { ScholarshipListFilters, SavedScholarship, ScholarshipApplication } from './scholarships.types'

export async function listScholarships(filters: ScholarshipListFilters) {
  const supabase = getSupabaseClient()

  try {
    const limit = Math.min(filters.limit || 20, 100)
    const offset = filters.offset || 0

    let query: any = supabase
      .from('scholarships')
      .select(`
        id,
        name,
        description,
        amount,
        award_frequency,
        application_deadline,
        scholarship_provider:scholarship_providers(id, name)
      `)
      .eq('is_published', true)
      .order('application_deadline', { ascending: true })
      .range(offset, offset + limit - 1)

    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
    }

    if (filters.min_amount) {
      query = query.gte('amount', filters.min_amount)
    }

    if (filters.max_amount) {
      query = query.lte('amount', filters.max_amount)
    }

    if (filters.provider_id) {
      query = query.eq('scholarship_provider_id', filters.provider_id)
    }

    const { data, error, count } = await query

    if (error) {
      logger.error('Error fetching scholarships', { error })
      throw new AppError({
        code: 'SCHOLARSHIPS_FETCH_ERROR',
        message: 'Failed to fetch scholarships',
        statusCode: 500,
      })
    }

    return {
      scholarships: (data || []).map((s: any) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        amount: s.amount,
        award_frequency: s.award_frequency,
        application_deadline: s.application_deadline,
        provider: (s.scholarship_provider as any)?.name || 'Government',
      })),
      total: count || 0,
      limit,
      offset,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error fetching scholarships', { error })
    throw new AppError({
      code: 'SCHOLARSHIPS_ERROR',
      message: 'Failed to fetch scholarships',
      statusCode: 500,
    })
  }
}

export async function getScholarshipDetail(scholarshipId: string) {
  const supabase = getSupabaseClient()

  try {
    const { data: scholarship, error: schError } = (await supabase
      .from('scholarships') as any)
      .select(`
        id,
        name,
        description,
        eligibility_criteria,
        amount,
        award_frequency,
        application_deadline,
        benefits,
        application_link,
        scholarship_provider:scholarship_providers(id, name)
      `)
      .eq('id', scholarshipId)
      .eq('is_published', true)
      .single()

    if (schError || !scholarship) {
      throw new AppError({
        code: 'SCHOLARSHIP_NOT_FOUND',
        message: 'Scholarship not found',
        statusCode: 404,
      })
    }

    // Fetch criteria
    const { data: criteria } = (await supabase
      .from('scholarship_criteria') as any)
      .select('*')
      .eq('scholarship_id', scholarship.id)

    // Fetch benefits
    const { data: benefitsData } = (await supabase
      .from('scholarship_benefits') as any)
      .select('*')
      .eq('scholarship_id', scholarship.id)

    return {
      id: scholarship.id,
      name: scholarship.name,
      description: scholarship.description,
      eligibility_criteria: scholarship.eligibility_criteria,
      amount: scholarship.amount,
      award_frequency: scholarship.award_frequency,
      application_deadline: scholarship.application_deadline,
      benefits: scholarship.benefits,
      application_link: scholarship.application_link,
      provider: (scholarship.scholarship_provider as any)?.name || 'Government',
      criteria: criteria || [],
      benefitsList: benefitsData || [],
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Error fetching scholarship detail', { error })
    throw new AppError({
      code: 'SCHOLARSHIPS_ERROR',
      message: 'Failed to fetch scholarship',
      statusCode: 500,
    })
  }
}

export async function saveScholarship(userId: string, scholarshipId: string, application?: ScholarshipApplication) {
  const supabase = getSupabaseClient()

  try {
    // Verify scholarship exists
    const { data: sch } = (await supabase
      .from('scholarships') as any)
      .select('id')
      .eq('id', scholarshipId)
      .eq('is_published', true)
      .single()

    if (!sch) {
      throw new AppError({
        code: 'SCHOLARSHIP_NOT_FOUND',
        message: 'Scholarship not found',
        statusCode: 404,
      })
    }

    const { data, error } = (await supabase
      .from('saved_scholarships') as any)
      .insert([{
        user_id: userId,
        scholarship_id: scholarshipId,
        application_status: application?.status || 'interested',
        application_date: application?.application_date,
        notes: application?.notes,
      }])
      .select()
      .single()

    if (error) {
      logger.error('Error saving scholarship', { error })
      throw new AppError({
        code: 'SAVE_ERROR',
        message: 'Failed to save scholarship',
        statusCode: 500,
      })
    }

    return { success: true, saved: data }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error saving scholarship', { error })
    throw new AppError({
      code: 'SCHOLARSHIPS_ERROR',
      message: 'Failed to save scholarship',
      statusCode: 500,
    })
  }
}

export async function getSavedScholarships(userId: string, limit = 50, offset = 0) {
  const supabase = getSupabaseClient()

  try {
    const { data, error, count } = (await supabase
      .from('saved_scholarships') as any)
      .select(`
        id,
        scholarship_id,
        application_status,
        application_date,
        saved_at,
        scholarship:scholarships(id, name, amount, application_deadline, scholarship_provider:scholarship_providers(name))
      `)
      .eq('user_id', userId)
      .order('saved_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      logger.error('Error fetching saved scholarships', { error })
      return { saved: [], total: 0 }
    }

    return {
      saved: (data || []).map((s: any) => ({
        id: s.id,
        scholarship: (s.scholarship as any),
        application_status: s.application_status,
        application_date: s.application_date,
      })),
      total: count || 0,
    }
  } catch (error) {
    logger.error('Unexpected error fetching saved scholarships', { error })
    return { saved: [], total: 0 }
  }
}

export async function updateScholarshipApplication(
  userId: string,
  savedScholarshipId: string,
  updates: Partial<ScholarshipApplication>
) {
  const supabase = getSupabaseClient()

  try {
    // Verify user owns this saved scholarship
    const { data: saved, error: fetchError } = (await supabase
      .from('saved_scholarships') as any)
      .select('id')
      .eq('id', savedScholarshipId)
      .eq('user_id', userId)
      .single()

    if (fetchError || !saved) {
      throw new AppError({
        code: 'NOT_FOUND',
        message: 'Saved scholarship not found',
        statusCode: 404,
      })
    }

    const { data, error } = (await supabase
      .from('saved_scholarships') as any)
      .update({
        ...(updates.status && { application_status: updates.status }),
        ...(updates.application_date && { application_date: updates.application_date }),
        ...(updates.notes && { notes: updates.notes }),
      })
      .eq('id', savedScholarshipId)
      .select()
      .single()

    if (error) {
      logger.error('Error updating scholarship application', { error })
      throw new AppError({
        code: 'UPDATE_ERROR',
        message: 'Failed to update scholarship application',
        statusCode: 500,
      })
    }

    return { success: true, updated: data }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error updating scholarship application', { error })
    throw new AppError({
      code: 'SCHOLARSHIPS_ERROR',
      message: 'Failed to update scholarship application',
      statusCode: 500,
    })
  }
}

export async function getScholarshipProviders() {
  const supabase = getSupabaseClient()

  try {
    const { data, error } = (await supabase
      .from('scholarship_providers') as any)
      .select('id, name')
      .order('name', { ascending: true })

    if (error) {
      logger.error('Error fetching scholarship providers', { error })
      return []
    }

    return data || []
  } catch (error) {
    logger.error('Unexpected error fetching scholarship providers', { error })
    return []
  }
}
