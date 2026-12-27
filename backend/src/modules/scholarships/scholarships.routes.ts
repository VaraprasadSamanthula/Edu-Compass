import { Router } from 'express'
import * as controller from './scholarships.controller'
import { requireAuth } from '../../middleware/auth'

const router = Router()

// Public routes
router.get('/', controller.listScholarships)
router.get('/providers', controller.getProviders)
router.get('/:id', controller.getScholarship)

// Protected routes
router.post('/saved', requireAuth, controller.saveScholarship)
router.get('/user/saved', requireAuth, controller.getSavedScholarships)
router.put('/user/saved/:id', requireAuth, controller.updateScholarship)

export default router
