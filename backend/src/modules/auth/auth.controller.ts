import { Request, Response, NextFunction } from 'express'
import * as authService from './auth.service'
import { registerSchema, loginSchema } from './auth.validation'
import { ZodError } from 'zod'
import logger from '../../utils/logger'
import { AppError } from '../../utils/errors'

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const data = registerSchema.parse(req.body)
    const result = await authService.registerUser(data)
    res.status(201).json(result)
  } catch (error) {
    if (error instanceof ZodError) {
      const fieldErrors = error.flatten().fieldErrors
      return next(
        new AppError({
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          statusCode: 400,
          details: fieldErrors,
        })
      )
    }
    next(error)
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const data = loginSchema.parse(req.body)
    const result = await authService.loginUser(data)

    // Set secure HTTP-only cookie with refresh token (if BFF pattern)
    res.cookie('refreshToken', result.session?.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    res.json({
      user: result.user,
      session: {
        access_token: result.session?.access_token,
        expires_in: result.session?.expires_in,
      },
    })
  } catch (error) {
    if (error instanceof ZodError) {
      const fieldErrors = error.flatten().fieldErrors
      return next(
        new AppError({
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          statusCode: 400,
          details: fieldErrors,
        })
      )
    }
    next(error)
  }
}

export async function getCurrentUser(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Not authenticated',
        statusCode: 401,
      })
    }

    const user = await authService.getCurrentUser(req.user.id)
    res.json(user)
  } catch (error) {
    next(error)
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Not authenticated',
        statusCode: 401,
      })
    }

    await authService.logoutUser(req.user.id)

    // Clear refresh token cookie
    res.clearCookie('refreshToken')

    res.json({ message: 'Logged out successfully' })
  } catch (error) {
    next(error)
  }
}
