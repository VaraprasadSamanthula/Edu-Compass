import { Request, Response, NextFunction } from 'express'
import { getSupabaseClient } from '../integrations/supabase'
import { AppError } from '../utils/errors'
import logger from '../utils/logger'

// Extend Express Request to include authenticated user info
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
        accessToken: string
      }
    }
  }
}

export async function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next()
  }

  const accessToken = authHeader.slice(7)

  try {
    const supabase = getSupabaseClient()

    // Verify the JWT token with Supabase
    const { data, error } = await supabase.auth.getUser(accessToken)

    if (error || !data.user) {
      logger.debug('Invalid or expired token', { error: error?.message })
      throw new AppError({
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired authentication token',
        statusCode: 401,
      })
    }

    // Attach user info to request
    req.user = {
      id: data.user.id,
      email: data.user.email || '',
      accessToken,
    }

    next()
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }

    logger.error('Authentication error', { error })
    next(
      new AppError({
        code: 'AUTH_ERROR',
        message: 'Authentication failed',
        statusCode: 500,
      })
    )
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(
      new AppError({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
        statusCode: 401,
      })
    )
  }
  next()
}

export function requireRole(...roles: string[]) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(
        new AppError({
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          statusCode: 401,
        })
      )
    }

    try {
      const supabase = getSupabaseClient()

      // Query user's role from role_assignments table
      const { data: roleData, error } = await supabase
        .from('role_assignments')
        .select('role')
        .eq('user_id', req.user.id)
        .eq('status', 'approved')
        .single()

      if (error || !roleData) {
        logger.debug('No approved role found for user', { userId: req.user.id })
        return next(
          new AppError({
            code: 'FORBIDDEN',
            message: 'Insufficient permissions',
            statusCode: 403,
          })
        )
      }

      const typedRoleData = roleData as { role: string }

      if (!roles.includes(typedRoleData.role)) {
        logger.debug('User role not in required roles', {
          userId: req.user.id,
          userRole: typedRoleData.role,
          requiredRoles: roles,
        })
        return next(
          new AppError({
            code: 'FORBIDDEN',
            message: 'Insufficient permissions',
            statusCode: 403,
          })
        )
      }

      next()
    } catch (error) {
      logger.error('Role check error', { error, userId: req.user.id })
      next(
        new AppError({
          code: 'AUTH_ERROR',
          message: 'Failed to verify permissions',
          statusCode: 500,
        })
      )
    }
  }
}
