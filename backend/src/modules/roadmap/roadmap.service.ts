import { getSupabaseClient } from '../../integrations/supabase'
import { AppError } from '../../utils/errors'
import logger from '../../utils/logger'
import { Roadmap, Milestone, CreateRoadmapRequest, UpdateRoadmapRequest, CreateMilestoneRequest, UpdateMilestoneRequest } from './roadmap.types'

export async function createRoadmap(userId: string, req: CreateRoadmapRequest): Promise<Roadmap> {
  const supabase = getSupabaseClient()

  try {
    // Verify career exists and belongs to published career
    const { data: career, error: careerError } = await supabase
      .from('careers')
      .select('id, title')
      .eq('id', req.career_id)
      .eq('is_published', true)
      .single()

    if (careerError || !career) {
      throw new AppError({
        code: 'CAREER_NOT_FOUND',
        message: 'Career not found',
        statusCode: 404,
      })
    }

    // Create roadmap
    const { data, error } = await supabase
      .from('student_roadmaps')
      .insert([
        {
          user_id: userId,
          career_id: req.career_id,
          title: req.title,
          description: req.description,
          selected_pathway_id: req.selected_pathway_id,
          start_date: req.start_date,
          target_completion_date: req.target_completion_date,
          status: 'planning',
        },
      ] as any)
      .select()
      .single() as any

    if (error || !data) {
      logger.error('Error creating roadmap', { error })
      throw new AppError({
        code: 'ROADMAP_CREATE_ERROR',
        message: 'Failed to create roadmap',
        statusCode: 500,
      })
    }

    const careerTitle = (career as any).title

    return {
      id: data.id,
      user_id: userId,
      career_id: req.career_id,
      career_title: careerTitle,
      title: data.title,
      description: data.description,
      selected_pathway_id: data.selected_pathway_id,
      start_date: data.start_date,
      target_completion_date: data.target_completion_date,
      status: data.status,
      created_at: data.created_at,
      updated_at: data.updated_at,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error creating roadmap', { error })
    throw new AppError({
      code: 'ROADMAP_ERROR',
      message: 'Failed to create roadmap',
      statusCode: 500,
    })
  }
}

export async function getRoadmap(userId: string, roadmapId: string): Promise<Roadmap> {
  const supabase = getSupabaseClient()

  try {
    const { data, error } = await supabase
      .from('student_roadmaps')
      .select(`
        id,
        user_id,
        career_id,
        title,
        description,
        selected_pathway_id,
        start_date,
        target_completion_date,
        status,
        created_at,
        updated_at,
        career:careers(title)
      `)
      .eq('id', roadmapId)
      .eq('user_id', userId)
      .single() as any

    if (error || !data) {
      throw new AppError({
        code: 'ROADMAP_NOT_FOUND',
        message: 'Roadmap not found',
        statusCode: 404,
      })
    }

    // Fetch milestones
    const milestones = await getMilestones(roadmapId)

    return {
      id: data.id,
      user_id: data.user_id,
      career_id: data.career_id,
      career_title: (data.career as any)?.title || 'Unknown',
      title: data.title,
      description: data.description,
      selected_pathway_id: data.selected_pathway_id,
      start_date: data.start_date,
      target_completion_date: data.target_completion_date,
      status: data.status,
      created_at: data.created_at,
      updated_at: data.updated_at,
      milestones,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Error fetching roadmap', { error })
    throw new AppError({
      code: 'ROADMAP_ERROR',
      message: 'Failed to fetch roadmap',
      statusCode: 500,
    })
  }
}

export async function listRoadmaps(userId: string): Promise<Roadmap[]> {
  const supabase = getSupabaseClient()

  try {
    const { data, error } = await supabase
      .from('student_roadmaps')
      .select(`
        id,
        user_id,
        career_id,
        title,
        description,
        selected_pathway_id,
        start_date,
        target_completion_date,
        status,
        created_at,
        updated_at,
        career:careers(title)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false }) as any

    if (error) {
      logger.error('Error listing roadmaps', { error })
      return []
    }

    return (data || []).map((r: any) => ({
      id: r.id,
      user_id: r.user_id,
      career_id: r.career_id,
      career_title: (r.career as any)?.title || 'Unknown',
      title: r.title,
      description: r.description,
      selected_pathway_id: r.selected_pathway_id,
      start_date: r.start_date,
      target_completion_date: r.target_completion_date,
      status: r.status,
      created_at: r.created_at,
      updated_at: r.updated_at,
    }))
  } catch (error) {
    logger.error('Unexpected error listing roadmaps', { error })
    return []
  }
}

export async function updateRoadmap(
  userId: string,
  roadmapId: string,
  req: UpdateRoadmapRequest
): Promise<Roadmap> {
  const supabase = getSupabaseClient()

  try {
    // Verify ownership
    const { data: existing } = await supabase
      .from('student_roadmaps')
      .select('id')
      .eq('id', roadmapId)
      .eq('user_id', userId)
      .single()

    if (!existing) {
      throw new AppError({
        code: 'ROADMAP_NOT_FOUND',
        message: 'Roadmap not found',
        statusCode: 404,
      })
    }

    const { data, error } = await (supabase
      .from('student_roadmaps') as any)
      .update({
        title: req.title,
        description: req.description,
        status: req.status,
        target_completion_date: req.target_completion_date,
        updated_at: new Date().toISOString(),
      })
      .eq('id', roadmapId)
      .select()
      .single()

    if (error || !data) {
      throw new AppError({
        code: 'ROADMAP_UPDATE_ERROR',
        message: 'Failed to update roadmap',
        statusCode: 500,
      })
    }

    return getRoadmap(userId, roadmapId)
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error updating roadmap', { error })
    throw new AppError({
      code: 'ROADMAP_ERROR',
      message: 'Failed to update roadmap',
      statusCode: 500,
    })
  }
}

export async function deleteRoadmap(userId: string, roadmapId: string): Promise<void> {
  const supabase = getSupabaseClient()

  try {
    // Verify ownership
    const { data: existing } = await supabase
      .from('student_roadmaps')
      .select('id')
      .eq('id', roadmapId)
      .eq('user_id', userId)
      .single()

    if (!existing) {
      throw new AppError({
        code: 'ROADMAP_NOT_FOUND',
        message: 'Roadmap not found',
        statusCode: 404,
      })
    }

    const { error } = await supabase
      .from('student_roadmaps')
      .delete()
      .eq('id', roadmapId)

    if (error) {
      throw new AppError({
        code: 'ROADMAP_DELETE_ERROR',
        message: 'Failed to delete roadmap',
        statusCode: 500,
      })
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error deleting roadmap', { error })
    throw new AppError({
      code: 'ROADMAP_ERROR',
      message: 'Failed to delete roadmap',
      statusCode: 500,
    })
  }
}

export async function getMilestones(roadmapId: string): Promise<Milestone[]> {
  const supabase = getSupabaseClient()

  try {
    const { data, error } = await supabase
      .from('roadmap_milestones')
      .select(`
        id,
        roadmap_id,
        title,
        description,
        milestone_type,
        planned_start_date,
        planned_completion_date,
        actual_completion_date,
        status,
        progress_percentage,
        display_order,
        created_at,
        updated_at
      `)
      .eq('roadmap_id', roadmapId)
      .order('display_order', { ascending: true }) as any

    if (error) return []

    return (data || []).map((m: any) => ({
      id: m.id,
      roadmap_id: m.roadmap_id,
      title: m.title,
      description: m.description,
      milestone_type: m.milestone_type,
      planned_start_date: m.planned_start_date,
      planned_completion_date: m.planned_completion_date,
      actual_completion_date: m.actual_completion_date,
      status: m.status,
      progress_percentage: m.progress_percentage,
      display_order: m.display_order,
      created_at: m.created_at,
      updated_at: m.updated_at,
    }))
  } catch (error) {
    logger.error('Error fetching milestones', { error })
    return []
  }
}

export async function createMilestone(
  userId: string,
  roadmapId: string,
  req: CreateMilestoneRequest
): Promise<Milestone> {
  const supabase = getSupabaseClient()

  try {
    // Verify roadmap ownership
    const { data: roadmap } = await supabase
      .from('student_roadmaps')
      .select('id')
      .eq('id', roadmapId)
      .eq('user_id', userId)
      .single()

    if (!roadmap) {
      throw new AppError({
        code: 'ROADMAP_NOT_FOUND',
        message: 'Roadmap not found',
        statusCode: 404,
      })
    }

    const { data, error } = await supabase
      .from('roadmap_milestones')
      .insert([
        {
          roadmap_id: roadmapId,
          title: req.title,
          description: req.description,
          milestone_type: req.milestone_type,
          planned_start_date: req.planned_start_date,
          planned_completion_date: req.planned_completion_date,
          status: 'pending',
          progress_percentage: 0,
          display_order: req.display_order,
        },
      ] as any)
      .select()
      .single() as any

    if (error || !data) {
      throw new AppError({
        code: 'MILESTONE_CREATE_ERROR',
        message: 'Failed to create milestone',
        statusCode: 500,
      })
    }

    return {
      id: data.id,
      roadmap_id: data.roadmap_id,
      title: data.title,
      description: data.description,
      milestone_type: data.milestone_type,
      planned_start_date: data.planned_start_date,
      planned_completion_date: data.planned_completion_date,
      actual_completion_date: data.actual_completion_date,
      status: data.status,
      progress_percentage: data.progress_percentage,
      display_order: data.display_order,
      created_at: data.created_at,
      updated_at: data.updated_at,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error creating milestone', { error })
    throw new AppError({
      code: 'MILESTONE_ERROR',
      message: 'Failed to create milestone',
      statusCode: 500,
    })
  }
}

export async function updateMilestone(
  userId: string,
  roadmapId: string,
  milestoneId: string,
  req: UpdateMilestoneRequest
): Promise<Milestone> {
  const supabase = getSupabaseClient()

  try {
    // Verify roadmap ownership
    const { data: roadmap } = await supabase
      .from('student_roadmaps')
      .select('id')
      .eq('id', roadmapId)
      .eq('user_id', userId)
      .single()

    if (!roadmap) {
      throw new AppError({
        code: 'ROADMAP_NOT_FOUND',
        message: 'Roadmap not found',
        statusCode: 404,
      })
    }

    const { data, error } = await (supabase
      .from('roadmap_milestones') as any)
      .update({
        title: req.title,
        description: req.description,
        status: req.status,
        progress_percentage: req.progress_percentage,
        planned_completion_date: req.planned_completion_date,
        actual_completion_date: req.actual_completion_date,
        updated_at: new Date().toISOString(),
      })
      .eq('id', milestoneId)
      .eq('roadmap_id', roadmapId)
      .select()
      .single()

    if (error || !data) {
      throw new AppError({
        code: 'MILESTONE_NOT_FOUND',
        message: 'Milestone not found',
        statusCode: 404,
      })
    }

    return {
      id: data.id,
      roadmap_id: data.roadmap_id,
      title: data.title,
      description: data.description,
      milestone_type: data.milestone_type,
      planned_start_date: data.planned_start_date,
      planned_completion_date: data.planned_completion_date,
      actual_completion_date: data.actual_completion_date,
      status: data.status,
      progress_percentage: data.progress_percentage,
      display_order: data.display_order,
      created_at: data.created_at,
      updated_at: data.updated_at,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error updating milestone', { error })
    throw new AppError({
      code: 'MILESTONE_ERROR',
      message: 'Failed to update milestone',
      statusCode: 500,
    })
  }
}
