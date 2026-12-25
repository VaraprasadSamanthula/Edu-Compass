import { Router } from 'express'
import * as authController from './auth.controller'
import { authMiddleware, requireAuth } from '../../middleware/auth'
import { authLimiter } from '../../middleware/rateLimiter'

const router = Router()

// Apply stricter rate limiting to auth endpoints
router.post('/register', authLimiter, authController.register)
router.post('/login', authLimiter, authController.login)

// Protected endpoints
router.get('/me', authMiddleware, requireAuth, authController.getCurrentUser)
router.post('/logout', authMiddleware, requireAuth, authController.logout)

export default router
