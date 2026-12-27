import { Router } from 'express'
import * as onboardingController from './onboarding.controller'
import { requireAuth } from '../../middleware/auth'

const router = Router()

// All onboarding endpoints require authentication
router.use(requireAuth)

// Complete student onboarding
router.post('/student', onboardingController.completeStudentOnboarding)

// Complete mentor onboarding
router.post('/mentor', onboardingController.completeMentorOnboarding)

// Get onboarding status
router.get('/status', onboardingController.getOnboardingStatus)

export default router
