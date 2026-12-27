import { Router } from 'express'
import * as controller from './roadmap.controller'
import { requireAuth } from '../../middleware/auth'

const router = Router()

// Roadmap routes
router.post('/', requireAuth, controller.createRoadmap)
router.get('/', requireAuth, controller.listRoadmaps)
router.get('/:id', requireAuth, controller.getRoadmap)
router.put('/:id', requireAuth, controller.updateRoadmap)
router.delete('/:id', requireAuth, controller.deleteRoadmap)

// Milestone routes
router.post('/:roadmapId/milestones', requireAuth, controller.createMilestone)
router.put('/:roadmapId/milestones/:milestoneId', requireAuth, controller.updateMilestone)

export default router
