import { Request, Response, NextFunction } from 'express'
import * as onboardingService from './onboarding.service'
import { studentOnboardingSchema, mentorOnboardingSchema } from './onboarding.validation'
import { ZodError } from 'zod'
import logger from '../../utils/logger'
import { AppError } from '../../utils/errors'

export async function completeStudentOnboarding(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Not authenticated',
        statusCode: 401,
      })
    }

    const data = studentOnboardingSchema.parse(req.body)
    const result = await onboardingService.completeStudentOnboarding(req.user.id, data)

    res.status(200).json(result)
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

export async function completeMentorOnboarding(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Not authenticated',
        statusCode: 401,
      })
    }

    const data = mentorOnboardingSchema.parse(req.body)
    const result = await onboardingService.completeMentorOnboarding(req.user.id, data)

    res.status(200).json(result)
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

export async function getOnboardingStatus(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Not authenticated',
        statusCode: 401,
      })
    }

    const status = await onboardingService.getOnboardingStatus(req.user.id)
    res.status(200).json(status)
  } catch (error) {
    next(error)
  }
}
