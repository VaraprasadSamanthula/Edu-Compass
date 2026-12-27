import { Request, Response } from 'express'
import * as service from './scholarships.service'
import { AppError } from '../../utils/errors'
import logger from '../../utils/logger'

export async function listScholarships(req: Request, res: Response) {
  try {
    const { search, min_amount, max_amount, provider_id, limit, offset } = req.query

    const filters = {
      search: search as string | undefined,
      min_amount: min_amount ? parseInt(min_amount as string) : undefined,
      max_amount: max_amount ? parseInt(max_amount as string) : undefined,
      provider_id: provider_id as string | undefined,
      limit: limit ? parseInt(limit as string) : 20,
      offset: offset ? parseInt(offset as string) : 0,
    }

    const result = await service.listScholarships(filters)
    res.json(result)
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message })
    }
    logger.error('Error in listScholarships', { error })
    res.status(500).json({ error: 'Failed to fetch scholarships' })
  }
}

export async function getScholarship(req: Request, res: Response) {
  try {
    const { id } = req.params

    if (!id) {
      return res.status(400).json({ error: 'Scholarship ID required' })
    }

    const scholarship = await service.getScholarshipDetail(id)
    res.json(scholarship)
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message })
    }
    logger.error('Error in getScholarship', { error })
    res.status(500).json({ error: 'Failed to fetch scholarship' })
  }
}

export async function saveScholarship(req: Request, res: Response) {
  try {
    const userId = req.user?.id as string
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const { scholarship_id, status, application_date, notes } = req.body

    if (!scholarship_id) {
      return res.status(400).json({ error: 'scholarship_id is required' })
    }

    const result = await service.saveScholarship(userId, scholarship_id, {
      scholarship_id,
      status: status || 'interested',
      application_date,
      notes,
    })

    res.status(201).json(result)
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message })
    }
    logger.error('Error in saveScholarship', { error })
    res.status(500).json({ error: 'Failed to save scholarship' })
  }
}

export async function getSavedScholarships(req: Request, res: Response) {
  try {
    const userId = req.user?.id as string
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const { limit, offset } = req.query

    const result = await service.getSavedScholarships(
      userId,
      limit ? parseInt(limit as string) : 50,
      offset ? parseInt(offset as string) : 0
    )

    res.json(result)
  } catch (error) {
    logger.error('Error in getSavedScholarships', { error })
    res.status(500).json({ error: 'Failed to fetch saved scholarships' })
  }
}

export async function updateScholarship(req: Request, res: Response) {
  try {
    const userId = req.user?.id as string
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const { id } = req.params
    const { status, application_date, notes } = req.body

    if (!id) {
      return res.status(400).json({ error: 'Saved scholarship ID required' })
    }

    const result = await service.updateScholarshipApplication(userId, id, {
      status,
      application_date,
      notes,
    })

    res.json(result)
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message })
    }
    logger.error('Error in updateScholarship', { error })
    res.status(500).json({ error: 'Failed to update scholarship' })
  }
}

export async function getProviders(req: Request, res: Response) {
  try {
    const providers = await service.getScholarshipProviders()
    res.json(providers)
  } catch (error) {
    logger.error('Error in getProviders', { error })
    res.status(500).json({ error: 'Failed to fetch providers' })
  }
}
