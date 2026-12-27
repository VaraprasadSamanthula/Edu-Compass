import { getSupabaseClient } from '../../integrations/supabase'
import { AppError } from '../../utils/errors'
import logger from '../../utils/logger'

export async function getCareersWithFilters(filters: {
  category?: string
  search?: string
  limit?: number
  offset?: number
}) {
  const supabase = getSupabaseClient()
  const limit = Math.min(filters.limit || 20, 100) // Max 100 per page
  const offset = filters.offset || 0

  try {
    let query = supabase
      .from('careers')
      .select(`
        id,
        title,
        slug,
        short_description,
        category:career_categories(id, name, slug),
        is_published
      `)
      .eq('is_published', true)
      .order('title', { ascending: true })
      .range(offset, offset + limit - 1)

    if (filters.category) {
      query = query.eq('category_id', filters.category)
    }

    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%,short_description.ilike.%${filters.search}%`)
    }

    const { data, error, count } = await query

    if (error) {
      logger.error('Error fetching careers', { error })
      throw new AppError({
        code: 'CAREERS_FETCH_ERROR',
        message: 'Failed to fetch careers',
        statusCode: 500,
      })
    }

    return {
      careers: data || [],
      total: count || 0,
      limit,
      offset,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error fetching careers', { error })
    throw new AppError({
      code: 'CAREERS_ERROR',
      message: 'An error occurred while fetching careers',
      statusCode: 500,
    })
  }
}

export async function getCareerBySlug(slug: string) {
  const supabase = getSupabaseClient()

  try {
    const { data: career, error: careerError } = await supabase
      .from('careers')
      .select(`
        *,
        category:career_categories(id, name, slug),
        pathways:educational_pathways(*),
        exams:entrance_exams(*),
        skills:career_skills(*)
      `)
      .eq('slug', slug)
      .eq('is_published', true)
      .single()

    if (careerError || !career) {
      throw new AppError({
        code: 'CAREER_NOT_FOUND',
        message: 'Career not found',
        statusCode: 404,
      })
    }

    return career
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Error fetching career detail', { error, slug })
    throw new AppError({
      code: 'CAREER_DETAIL_ERROR',
      message: 'Failed to fetch career details',
      statusCode: 500,
    })
  }
}

export async function getCareerCategories() {
  const supabase = getSupabaseClient()

  try {
    const { data, error } = await supabase
      .from('career_categories')
      .select('id, name, slug, icon_name, display_order')
      .order('display_order', { ascending: true })

    if (error) {
      throw new AppError({
        code: 'CATEGORIES_ERROR',
        message: 'Failed to fetch categories',
        statusCode: 500,
      })
    }

    return data || []
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Error fetching categories', { error })
    throw new AppError({
      code: 'CATEGORIES_ERROR',
      message: 'Failed to fetch categories',
      statusCode: 500,
    })
  }
}

export async function saveCareer(userId: string, careerId: string) {
  const supabase = getSupabaseClient()

  try {
    // Verify career exists and is published
    const { data: career, error: careerError } = await supabase
      .from('careers')
      .select('id')
      .eq('id', careerId)
      .eq('is_published', true)
      .single()

    if (careerError || !career) {
      throw new AppError({
        code: 'CAREER_NOT_FOUND',
        message: 'Career not found',
        statusCode: 404,
      })
    }

    const { data, error } = await supabase
      .from('saved_careers')
      .insert({
        user_id: userId,
        career_id: careerId,
      } as never)
      .select()
      .single()

    if (error) {
      logger.error('Error saving career', { error })
      throw new AppError({
        code: 'SAVE_CAREER_ERROR',
        message: 'Failed to save career',
        statusCode: 500,
      })
    }

    return data
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error saving career', { error })
    throw new AppError({
      code: 'SAVE_CAREER_ERROR',
      message: 'Failed to save career',
      statusCode: 500,
    })
  }
}

export async function removeSavedCareer(userId: string, careerId: string) {
  const supabase = getSupabaseClient()

  try {
    const { error } = await supabase
      .from('saved_careers')
      .delete()
      .eq('user_id', userId)
      .eq('career_id', careerId)

    if (error) {
      logger.error('Error removing saved career', { error })
      throw new AppError({
        code: 'REMOVE_CAREER_ERROR',
        message: 'Failed to remove saved career',
        statusCode: 500,
      })
    }

    return { success: true }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error removing saved career', { error })
    throw new AppError({
      code: 'REMOVE_CAREER_ERROR',
      message: 'Failed to remove saved career',
      statusCode: 500,
    })
  }
}

export async function getSavedCareers(userId: string, limit = 50, offset = 0) {
  const supabase = getSupabaseClient()

  try {
    const { data, error, count } = await supabase
      .from('saved_careers')
      .select(`
        id,
        career_id,
        career:careers(id, title, slug, short_description, category:career_categories(name))
      `)
      .eq('user_id', userId)
      .order('saved_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      logger.error('Error fetching saved careers', { error })
      throw new AppError({
        code: 'SAVED_CAREERS_ERROR',
        message: 'Failed to fetch saved careers',
        statusCode: 500,
      })
    }

    return {
      saved: data || [],
      total: count || 0,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error fetching saved careers', { error })
    throw new AppError({
      code: 'SAVED_CAREERS_ERROR',
      message: 'Failed to fetch saved careers',
      statusCode: 500,
    })
  }
}

export async function getRecommendedCareers(interests: string[], skills: string[]) {
  const supabase = getSupabaseClient()

  try {
    // Simple recommendation: careers that match interests/skills (can be enhanced later)
    let query = supabase
      .from('careers')
      .select('id, title, slug, short_description, relevant_interests, relevant_skills, category:career_categories(name)')
      .eq('is_published', true)
      .limit(10)

    const { data, error } = await query

    if (error) {
      throw new AppError({
        code: 'RECOMMENDATIONS_ERROR',
        message: 'Failed to fetch recommendations',
        statusCode: 500,
      })
    }

    // Client-side scoring: careers matching interests/skills
    const scored = (data || []).map((career: any) => {
      const interestMatches = (career.relevant_interests || []).filter((i: string) =>
        interests.some((interest) => i.toLowerCase().includes(interest.toLowerCase()))
      ).length

      const skillMatches = (career.relevant_skills || []).filter((s: string) =>
        skills.some((skill) => s.toLowerCase().includes(skill.toLowerCase()))
      ).length

      return {
        ...career,
        matchScore: interestMatches * 2 + skillMatches,
      }
    })

    return scored.sort((a, b) => b.matchScore - a.matchScore)
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Error getting recommendations', { error })
    throw new AppError({
      code: 'RECOMMENDATIONS_ERROR',
      message: 'Failed to get recommendations',
      statusCode: 500,
    })
  }
}
