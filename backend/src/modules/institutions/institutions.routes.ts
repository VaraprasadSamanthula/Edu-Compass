import { Router } from 'express'
import * as controller from './institutions.controller'
import { requireAuth } from '../../middleware/auth'

const router = Router()

// Public routes
router.get('/', controller.listInstitutions)
router.get('/:slug', controller.getInstitution)

// Protected routes
router.post('/saved', requireAuth, controller.saveInstitution)
router.get('/user/saved', requireAuth, controller.getSavedInstitutions)

export default router
