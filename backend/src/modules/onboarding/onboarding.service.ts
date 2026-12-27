import { getSupabaseClient } from '../../integrations/supabase'
import { AppError } from '../../utils/errors'
import logger from '../../utils/logger'
import { StudentOnboardingData, MentorOnboardingData } from './onboarding.types'

/**
 * Complete student onboarding by creating a student profile
 * Student must have an approved 'student' role first
 */
export async function completeStudentOnboarding(userId: string, data: StudentOnboardingData) {
  const supabase = getSupabaseClient()

  try {
    // Verify user has approved student role
    const { data: roleData, error: roleError } = await supabase
      .from('role_assignments')
      .select('status')
      .eq('user_id', userId)
      .eq('role', 'student')
      .eq('status', 'approved')
      .single()

    if (roleError || !roleData) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Must have approved student role to complete onboarding',
        statusCode: 403,
      })
    }

    // Verify school exists and is verified
    const { data: schoolData, error: schoolError } = await supabase
      .from('schools')
      .select('id')
      .eq('id', data.school_id)
      .eq('verified', true)
      .single()

    if (schoolError || !schoolData) {
      throw new AppError({
        code: 'INVALID_SCHOOL',
        message: 'School not found or not verified',
        statusCode: 400,
      })
    }

    // Create or update student profile
    const { data: studentData, error: studentError } = await supabase
      .from('student_profiles')
      .upsert(
        {
          user_id: userId,
          school_id: data.school_id,
          class_level: data.class_level,
          created_at: new Date().toISOString(),
        } as never,
        { onConflict: 'user_id' }
      )
      .select()
      .single()

    if (studentError) {
      logger.error('Student onboarding error', { error: studentError })
      throw new AppError({
        code: 'ONBOARDING_FAILED',
        message: studentError.message || 'Failed to complete student onboarding',
        statusCode: 500,
      })
    }

    logger.info('Student onboarding completed', { userId, schoolId: data.school_id })

    return {
      success: true,
      message: 'Student onboarding completed',
      data: studentData,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected student onboarding error', { error })
    throw new AppError({
      code: 'ONBOARDING_ERROR',
      message: 'An unexpected error occurred during onboarding',
      statusCode: 500,
    })
  }
}

/**
 * Complete mentor onboarding by creating a mentor profile
 * Mentor must have an approved 'mentor' role first
 */
export async function completeMentorOnboarding(userId: string, data: MentorOnboardingData) {
  const supabase = getSupabaseClient()

  try {
    // Verify user has approved mentor role
    const { data: roleData, error: roleError } = await supabase
      .from('role_assignments')
      .select('status')
      .eq('user_id', userId)
      .eq('role', 'mentor')
      .eq('status', 'approved')
      .single()

    if (roleError || !roleData) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Must have approved mentor role to complete onboarding',
        statusCode: 403,
      })
    }

    // Create or update mentor profile
    const { data: mentorData, error: mentorError } = await supabase
      .from('mentor_profiles')
      .upsert(
        {
          user_id: userId,
          specializations: data.specializations,
          years_of_experience: data.years_of_experience,
          bio: data.bio,
          created_at: new Date().toISOString(),
        } as never,
        { onConflict: 'user_id' }
      )
      .select()
      .single()

    if (mentorError) {
      logger.error('Mentor onboarding error', { error: mentorError })
      throw new AppError({
        code: 'ONBOARDING_FAILED',
        message: mentorError.message || 'Failed to complete mentor onboarding',
        statusCode: 500,
      })
    }

    logger.info('Mentor onboarding completed', { userId })

    return {
      success: true,
      message: 'Mentor onboarding completed',
      data: mentorData,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected mentor onboarding error', { error })
    throw new AppError({
      code: 'ONBOARDING_ERROR',
      message: 'An unexpected error occurred during onboarding',
      statusCode: 500,
    })
  }
}

/**
 * Get onboarding status for a user
 */
export async function getOnboardingStatus(userId: string) {
  const supabase = getSupabaseClient()

  try {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('id', userId)
      .single()

    if (profileError || !profile) {
      throw new AppError({
        code: 'USER_NOT_FOUND',
        message: 'User not found',
        statusCode: 404,
      })
    }

    // Get active role
    const { data: roleData } = await supabase
      .from('role_assignments')
      .select('role, status')
      .eq('user_id', userId)
      .in('status', ['pending', 'approved'])
      .single()

    const typedRoleData = roleData as { role?: string; status?: string } | null

    // Check if student profile exists
    const { data: studentData } = await supabase
      .from('student_profiles')
      .select('id')
      .eq('user_id', userId)
      .single()

    // Check if mentor profile exists
    const { data: mentorData } = await supabase
      .from('mentor_profiles')
      .select('id')
      .eq('user_id', userId)
      .single()

    return {
      profile,
      role: typedRoleData?.role,
      role_status: typedRoleData?.status,
      student_onboarded: !!studentData,
      mentor_onboarded: !!mentorData,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Error fetching onboarding status', { error, userId })
    throw new AppError({
      code: 'FETCH_STATUS_ERROR',
      message: 'Failed to fetch onboarding status',
      statusCode: 500,
    })
  }
}
