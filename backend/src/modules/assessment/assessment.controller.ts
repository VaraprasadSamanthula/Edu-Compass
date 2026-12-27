import { Request, Response, NextFunction } from 'express'
import * as assessmentService from './assessment.service'
import { submitAssessmentSchema } from './assessment.types'
import { AppError } from '../../utils/errors'

export async function getQuestionnaire(req: Request, res: Response, next: NextFunction) {
  try {
    const { stage } = req.query

    if (!stage || typeof stage !== 'string') {
      throw new AppError({
        code: 'INVALID_REQUEST',
        message: 'Education stage parameter required',
        statusCode: 400,
      })
    }

    const questionnaire = assessmentService.getQuestionnaire(
      stage as 'class_8_9' | 'class_10' | 'class_11_12'
    )

    res.json(questionnaire)
  } catch (error) {
    next(error)
  }
}

export async function submitAssessment(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Must be logged in to submit assessment',
        statusCode: 401,
      })
    }

    const validated = submitAssessmentSchema.parse(req.body)

    const result = await assessmentService.submitAssessment(
      req.user.id,
      validated.education_stage,
      validated.answers
    )

    res.status(201).json(result)
  } catch (error) {
    next(error)
  }
}

export async function getAssessmentResults(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Must be logged in',
        statusCode: 401,
      })
    }

    const { id } = req.params

    if (id) {
      const result = await assessmentService.getAssessmentResults(req.user.id, id)
      res.json(result)
    } else {
      const results = await assessmentService.getAssessmentResults(req.user.id)
      res.json({ assessments: results })
    }
  } catch (error) {
    next(error)
  }
}
