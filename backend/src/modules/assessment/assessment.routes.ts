import { Router } from 'express'
import * as assessmentController from './assessment.controller'
import { requireAuth } from '../../middleware/auth'

const router = Router()

// Public: Get questionnaire for a stage
router.get('/questionnaire', assessmentController.getQuestionnaire)

// Protected: Submit assessment answers
router.post('/', requireAuth, assessmentController.submitAssessment)

// Protected: Get assessment results
router.get('/results/:id', requireAuth, assessmentController.getAssessmentResults)
router.get('/results', requireAuth, assessmentController.getAssessmentResults)

export default router
