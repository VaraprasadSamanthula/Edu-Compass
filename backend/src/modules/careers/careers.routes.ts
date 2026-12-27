import { Router } from 'express'
import * as careersController from './careers.controller'
import { requireAuth } from '../../middleware/auth'

const router = Router()

// Public routes
router.get('/categories', careersController.listCategories)
router.get('/recommendations', careersController.getRecommendations)
router.get('/', careersController.listCareers)
router.get('/:slug', careersController.getCareerDetail)

// Protected routes (authenticated users only)
router.post('/saved', requireAuth, careersController.saveCareer)
router.delete('/saved/:careerId', requireAuth, careersController.removeSavedCareer)
router.get('/user/saved', requireAuth, careersController.listSavedCareers)

export default router
