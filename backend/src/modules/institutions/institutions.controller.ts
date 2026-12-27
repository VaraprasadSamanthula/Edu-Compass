import { Request, Response, NextFunction } from 'express'
import * as service from './institutions.service'
import { AppError } from '../../utils/errors'

export async function listInstitutions(req: Request, res: Response, next: NextFunction) {
  try {
    const { search, district, type, government, limit, offset } = req.query
    const result = await service.listInstitutions({
      search: search as string,
      district: district as string,
      institution_type: type as string,
      is_government: government === 'true',
      limit: limit ? parseInt(limit as string) : 20,
      offset: offset ? parseInt(offset as string) : 0,
    })
    res.json(result)
  } catch (error) {
    next(error)
  }
}

export async function getInstitution(req: Request, res: Response, next: NextFunction) {
  try {
    const { slug } = req.params
    if (!slug) {
      throw new AppError({
        code: 'INVALID_REQUEST',
        message: 'Institution slug required',
        statusCode: 400,
      })
    }
    const institution = await service.getInstitutionDetail(slug)
    res.json(institution)
  } catch (error) {
    next(error)
  }
}

export async function saveInstitution(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Must be logged in',
        statusCode: 401,
      })
    }
    const { institutionId } = req.body
    if (!institutionId) {
      throw new AppError({
        code: 'INVALID_REQUEST',
        message: 'Institution ID required',
        statusCode: 400,
      })
    }
    await service.saveInstitution(req.user.id, institutionId)
    res.status(201).json({ success: true })
  } catch (error) {
    next(error)
  }
}

export async function getSavedInstitutions(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Must be logged in',
        statusCode: 401,
      })
    }
    const { limit, offset } = req.query
    const result = await service.getSavedInstitutions(
      req.user.id,
      limit ? parseInt(limit as string) : 50,
      offset ? parseInt(offset as string) : 0
    )
    res.json(result)
  } catch (error) {
    next(error)
  }
}
