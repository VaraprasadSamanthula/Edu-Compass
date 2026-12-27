import { Request, Response, NextFunction } from 'express'
import * as careersService from './careers.service'
import { AppError } from '../../utils/errors'
import { z } from 'zod'

const careerFiltersSchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  offset: z.coerce.number().min(0).optional(),
})

const recommendationSchema = z.object({
  interests: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
})

export async function listCareers(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = careerFiltersSchema.parse(req.query)
    const result = await careersService.getCareersWithFilters(filters)
    res.json(result)
  } catch (error) {
    next(error)
  }
}

export async function getCareerDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const { slug } = req.params
    if (!slug) {
      throw new AppError({
        code: 'INVALID_REQUEST',
        message: 'Career slug required',
        statusCode: 400,
      })
    }
    const career = await careersService.getCareerBySlug(slug)
    res.json(career)
  } catch (error) {
    next(error)
  }
}

export async function listCategories(req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await careersService.getCareerCategories()
    res.json(categories)
  } catch (error) {
    next(error)
  }
}

export async function saveCareer(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Must be logged in to save careers',
        statusCode: 401,
      })
    }
    const { careerId } = req.body
    if (!careerId) {
      throw new AppError({
        code: 'INVALID_REQUEST',
        message: 'Career ID required',
        statusCode: 400,
      })
    }
    const result = await careersService.saveCareer(req.user.id, careerId)
    res.status(201).json(result)
  } catch (error) {
    next(error)
  }
}

export async function removeSavedCareer(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Must be logged in',
        statusCode: 401,
      })
    }
    const { careerId } = req.params
    if (!careerId) {
      throw new AppError({
        code: 'INVALID_REQUEST',
        message: 'Career ID required',
        statusCode: 400,
      })
    }
    const result = await careersService.removeSavedCareer(req.user.id, careerId)
    res.json(result)
  } catch (error) {
    next(error)
  }
}

export async function listSavedCareers(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Must be logged in',
        statusCode: 401,
      })
    }
    const { limit, offset } = req.query
    const result = await careersService.getSavedCareers(
      req.user.id,
      (limit as any) || 50,
      (offset as any) || 0
    )
    res.json(result)
  } catch (error) {
    next(error)
  }
}

export async function getRecommendations(req: Request, res: Response, next: NextFunction) {
  try {
    const { interests, skills } = recommendationSchema.parse(req.body)
    const recommendations = await careersService.getRecommendedCareers(
      interests || [],
      skills || []
    )
    res.json(recommendations)
  } catch (error) {
    next(error)
  }
}
