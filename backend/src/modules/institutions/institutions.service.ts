import { getSupabaseClient } from '../../integrations/supabase'
import { AppError } from '../../utils/errors'
import logger from '../../utils/logger'

export async function listInstitutions(filters: {
  search?: string
  district?: string
  institution_type?: string
  is_government?: boolean
  limit?: number
  offset?: number
}) {
  const supabase = getSupabaseClient()

  try {
    const limit = Math.min(filters.limit || 20, 100)
    const offset = filters.offset || 0

    let query: any = supabase
      .from('institutions')
      .select(`
        id,
        name,
        slug,
        city,
        district,
        is_government,
        institution_type_id,
        institution_type:institution_types(name),
        average_fees
      `)
      .eq('is_published', true)
      .order('name', { ascending: true })
      .range(offset, offset + limit - 1)

    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,city.ilike.%${filters.search}%`)
    }

    if (filters.district) {
      query = query.eq('district', filters.district)
    }

    if (filters.institution_type) {
      query = query.eq('institution_types.name', filters.institution_type)
    }

    if (typeof filters.is_government === 'boolean') {
      query = query.eq('is_government', filters.is_government)
    }

    const { data, error, count } = await query

    if (error) {
      logger.error('Error fetching institutions', { error })
      throw new AppError({
        code: 'INSTITUTIONS_FETCH_ERROR',
        message: 'Failed to fetch institutions',
        statusCode: 500,
      })
    }

    return {
      institutions: (data || []).map((i: any) => ({
        id: i.id,
        name: i.name,
        slug: i.slug,
        city: i.city,
        district: i.district,
        is_government: i.is_government,
        institution_type: (i.institution_type as any)?.name || 'Other',
        average_fees: i.average_fees,
      })),
      total: count || 0,
      limit,
      offset,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error fetching institutions', { error })
    throw new AppError({
      code: 'INSTITUTIONS_ERROR',
      message: 'Failed to fetch institutions',
      statusCode: 500,
    })
  }
}

export async function getInstitutionDetail(slug: string) {
  const supabase = getSupabaseClient()

  try {
    const { data: institution, error: instError } = (await supabase
      .from('institutions') as any)
      .select(`
        id,
        name,
        slug,
        city,
        district,
        state,
        address,
        phone,
        email,
        website_url,
        is_government,
        affiliation,
        nba_accredited,
        nirf_ranked,
        programs,
        average_fees,
        scholarship_opportunities,
        is_published
      `)
      .eq('slug', slug)
      .eq('is_published', true)
      .single()

    if (instError || !institution) {
      throw new AppError({
        code: 'INSTITUTION_NOT_FOUND',
        message: 'Institution not found',
        statusCode: 404,
      })
    }

    // Fetch programs
    const { data: programs } = (await supabase
      .from('institution_programs') as any)
      .select('*')
      .eq('institution_id', institution.id)
      .order('name', { ascending: true })

    return {
      id: institution.id,
      name: institution.name,
      slug: institution.slug,
      city: institution.city,
      district: institution.district,
      state: institution.state,
      address: institution.address,
      phone: institution.phone,
      email: institution.email,
      website_url: institution.website_url,
      is_government: institution.is_government,
      affiliation: institution.affiliation,
      nba_accredited: institution.nba_accredited,
      nirf_ranked: institution.nirf_ranked,
      programs: programs || [],
      average_fees: institution.average_fees,
      scholarship_opportunities: institution.scholarship_opportunities,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Error fetching institution detail', { error })
    throw new AppError({
      code: 'INSTITUTIONS_ERROR',
      message: 'Failed to fetch institution',
      statusCode: 500,
    })
  }
}

export async function saveInstitution(userId: string, institutionId: string) {
  const supabase = getSupabaseClient()

  try {
    // Verify institution exists
    const { data: inst } = (await supabase
      .from('institutions') as any)
      .select('id')
      .eq('id', institutionId)
      .eq('is_published', true)
      .single()

    if (!inst) {
      throw new AppError({
        code: 'INSTITUTION_NOT_FOUND',
        message: 'Institution not found',
        statusCode: 404,
      })
    }

    const { data, error } = (await supabase
      .from('saved_institutions') as any)
      .insert([{
        user_id: userId,
        institution_id: institutionId,
      }])
      .select()
      .single()

    if (error) {
      logger.error('Error saving institution', { error })
      throw new AppError({
        code: 'SAVE_ERROR',
        message: 'Failed to save institution',
        statusCode: 500,
      })
    }

    return { success: true }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error saving institution', { error })
    throw new AppError({
      code: 'INSTITUTIONS_ERROR',
      message: 'Failed to save institution',
      statusCode: 500,
    })
  }
}

export async function getSavedInstitutions(userId: string, limit = 50, offset = 0) {
  const supabase = getSupabaseClient()

  try {
    const { data, error, count } = (await supabase
      .from('saved_institutions') as any)
      .select(`
        id,
        institution_id,
        institution:institutions(id, name, slug, city, district, is_government)
      `)
      .eq('user_id', userId)
      .order('saved_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      logger.error('Error fetching saved institutions', { error })
      return { saved: [], total: 0 }
    }

    return {
      saved: (data || []).map((s: any) => ({
        id: s.id,
        institution: (s.institution as any),
      })),
      total: count || 0,
    }
  } catch (error) {
    logger.error('Unexpected error fetching saved institutions', { error })
    return { saved: [], total: 0 }
  }
}
