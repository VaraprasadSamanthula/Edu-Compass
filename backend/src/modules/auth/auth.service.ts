import { getSupabaseClient, createAuthenticatedSupabaseClient } from '../../integrations/supabase'
import { AppError } from '../../utils/errors'
import logger from '../../utils/logger'
import { RegisterRequest, LoginRequest, CurrentUserResponse } from './auth.types'

export async function registerUser(data: RegisterRequest) {
  const supabase = getSupabaseClient()

  try {
    // Create Supabase Auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
    })

    if (authError) {
      logger.debug('Sign up error', { error: authError.message })
      throw new AppError({
        code: 'REGISTRATION_FAILED',
        message: authError.message || 'Failed to create account',
        statusCode: 400,
      })
    }

    if (!authData.user) {
      throw new AppError({
        code: 'REGISTRATION_FAILED',
        message: 'Failed to create account',
        statusCode: 400,
      })
    }

    // Create profile
    const { error: profileError } = await supabase.from('profiles').insert({
      id: authData.user.id,
      email: data.email,
      full_name: data.full_name,
    } as never)

    if (profileError) {
      logger.error('Profile creation error', { error: profileError })
      throw new AppError({
        code: 'PROFILE_CREATION_FAILED',
        message: 'Failed to create profile',
        statusCode: 500,
      })
    }

    // Create pending role assignment via RPC with the user's access token
    // This ensures apply_for_role() receives the correct auth context
    if (!authData.session?.access_token) {
      throw new AppError({
        code: 'ROLE_ASSIGNMENT_FAILED',
        message: 'Failed to establish user session for role assignment',
        statusCode: 500,
      })
    }

    const authSupabase = createAuthenticatedSupabaseClient(authData.session.access_token)
    const { data: roleData, error: roleError } = await authSupabase.rpc('apply_for_role', {
      p_role: data.role,
    })

    if (roleError) {
      logger.error('Role assignment creation error', { error: roleError })
      throw new AppError({
        code: 'ROLE_ASSIGNMENT_FAILED',
        message: roleError.message || 'Failed to create role assignment',
        statusCode: 500,
      })
    }

    if (!roleData) {
      throw new AppError({
        code: 'ROLE_ASSIGNMENT_FAILED',
        message: 'Failed to create role assignment',
        statusCode: 500,
      })
    }

    logger.info('User registered', { userId: authData.user.id, email: data.email, role: data.role })

    return {
      user: {
        id: authData.user.id,
        email: data.email,
        full_name: data.full_name,
      },
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected registration error', { error })
    throw new AppError({
      code: 'REGISTRATION_ERROR',
      message: 'An unexpected error occurred during registration',
      statusCode: 500,
    })
  }
}

export async function loginUser(data: LoginRequest) {
  const supabase = getSupabaseClient()

  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (authError) {
      logger.debug('Sign in error', { email: data.email })
      throw new AppError({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
        statusCode: 401,
      })
    }

    if (!authData.user || !authData.session) {
      throw new AppError({
        code: 'LOGIN_FAILED',
        message: 'Failed to log in',
        statusCode: 401,
      })
    }

    logger.info('User logged in', { userId: authData.user.id, email: data.email })

    return {
      user: {
        id: authData.user.id,
        email: authData.user.email || '',
      },
      session: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
        expires_in: authData.session.expires_in,
      },
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected login error', { error })
    throw new AppError({
      code: 'LOGIN_ERROR',
      message: 'An unexpected error occurred during login',
      statusCode: 500,
    })
  }
}

export async function getCurrentUser(userId: string): Promise<CurrentUserResponse> {
  const supabase = getSupabaseClient()

  try {
    // Get profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .eq('id', userId)
      .single()

    if (profileError || !profile) {
      throw new AppError({
        code: 'USER_NOT_FOUND',
        message: 'User profile not found',
        statusCode: 404,
      })
    }

    // Get approved role
    const { data: roleData } = await supabase
      .from('role_assignments')
      .select('role, status')
      .eq('user_id', userId)
      .eq('status', 'approved')
      .single()

    const typedProfile = profile as { id: string; email: string; full_name?: string }
    const typedRoleData = roleData as { role?: string; status?: string } | null

    return {
      id: typedProfile.id,
      email: typedProfile.email,
      full_name: typedProfile.full_name,
      role: typedRoleData?.role,
      role_status: typedRoleData?.status,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Error fetching current user', { error, userId })
    throw new AppError({
      code: 'FETCH_USER_ERROR',
      message: 'Failed to fetch user information',
      statusCode: 500,
    })
  }
}

export async function logoutUser(userId: string) {
  logger.info('User logged out', { userId })
  // Supabase handles session cleanup on client side
  // Backend can track logout if needed
  return { success: true }
}
