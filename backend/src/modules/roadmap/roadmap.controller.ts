import { Request, Response, NextFunction } from 'express'
import * as roadmapService from './roadmap.service'
import {
  createRoadmapSchema,
  updateRoadmapSchema,
  createMilestoneSchema,
  updateMilestoneSchema,
} from './roadmap.types'
import { AppError } from '../../utils/errors'

export async function createRoadmap(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError({ code: 'UNAUTHORIZED', message: 'Must be logged in', statusCode: 401 })
    const validated = createRoadmapSchema.parse(req.body)
    const roadmap = await roadmapService.createRoadmap(req.user.id, validated)
    res.status(201).json(roadmap)
  } catch (error) {
    next(error)
  }
}

export async function getRoadmap(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError({ code: 'UNAUTHORIZED', message: 'Must be logged in', statusCode: 401 })
    const { id } = req.params
    const roadmap = await roadmapService.getRoadmap(req.user.id, id)
    res.json(roadmap)
  } catch (error) {
    next(error)
  }
}

export async function listRoadmaps(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError({ code: 'UNAUTHORIZED', message: 'Must be logged in', statusCode: 401 })
    const roadmaps = await roadmapService.listRoadmaps(req.user.id)
    res.json({ roadmaps })
  } catch (error) {
    next(error)
  }
}

export async function updateRoadmap(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError({ code: 'UNAUTHORIZED', message: 'Must be logged in', statusCode: 401 })
    const { id } = req.params
    const validated = updateRoadmapSchema.parse(req.body)
    const roadmap = await roadmapService.updateRoadmap(req.user.id, id, validated)
    res.json(roadmap)
  } catch (error) {
    next(error)
  }
}

export async function deleteRoadmap(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError({ code: 'UNAUTHORIZED', message: 'Must be logged in', statusCode: 401 })
    const { id } = req.params
    await roadmapService.deleteRoadmap(req.user.id, id)
    res.json({ success: true })
  } catch (error) {
    next(error)
  }
}

export async function createMilestone(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError({ code: 'UNAUTHORIZED', message: 'Must be logged in', statusCode: 401 })
    const { roadmapId } = req.params
    const validated = createMilestoneSchema.parse(req.body)
    const milestone = await roadmapService.createMilestone(req.user.id, roadmapId, validated)
    res.status(201).json(milestone)
  } catch (error) {
    next(error)
  }
}

export async function updateMilestone(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError({ code: 'UNAUTHORIZED', message: 'Must be logged in', statusCode: 401 })
    const { roadmapId, milestoneId } = req.params
    const validated = updateMilestoneSchema.parse(req.body)
    const milestone = await roadmapService.updateMilestone(req.user.id, roadmapId, milestoneId, validated)
    res.json(milestone)
  } catch (error) {
    next(error)
  }
}
