import express, { Request, Response, NextFunction } from 'express'
import helmet from 'helmet'
import { apiLimiter } from './middleware/rateLimiter'
import { requestLogger } from './middleware/requestLogger'
import { authMiddleware } from './middleware/auth'
import { errorHandler } from './middleware/errorHandler'
import { getEnv } from './config/env'
import { initializeSupabase } from './integrations/supabase'
import authRoutes from './modules/auth/auth.routes'
import onboardingRoutes from './modules/onboarding/onboarding.routes'
import careersRoutes from './modules/careers/careers.routes'
import assessmentRoutes from './modules/assessment/assessment.routes'
import roadmapRoutes from './modules/roadmap/roadmap.routes'
import institutionsRoutes from './modules/institutions/institutions.routes'
import scholarshipsRoutes from './modules/scholarships/scholarships.routes'
import logger from './utils/logger'

const env = getEnv()

export function createApp() {
  const app = express()

  // Initialize Supabase on first request (after env variables are loaded)
  let supabaseInitialized = false
  app.use((req, res, next) => {
    if (!supabaseInitialized) {
      try {
        initializeSupabase()
        supabaseInitialized = true
      } catch (error) {
        logger.warn('Supabase not configured yet. Some endpoints will not be available.')
      }
    }
    next()
  })

  // Security middleware
  app.use(helmet())

  // Body parsing
  app.use(express.json({ limit: '10kb' }))
  app.use(express.urlencoded({ limit: '10kb', extended: true }))

  // Logging
  app.use(requestLogger)

  // Rate limiting
  app.use(apiLimiter)

  // Authentication middleware (attaches user to req if token present)
  app.use(authMiddleware)

  // Health check endpoint
  app.get(`${env.API_PREFIX}/health`, (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'edu-compass-backend',
      version: '0.1.0',
    })
  })

  // Auth routes
  app.use(`${env.API_PREFIX}/auth`, authRoutes)

  // Onboarding routes
  app.use(`${env.API_PREFIX}/onboarding`, onboardingRoutes)

  // Careers routes
  app.use(`${env.API_PREFIX}/careers`, careersRoutes)

  // Assessment routes
  app.use(`${env.API_PREFIX}/assessments`, assessmentRoutes)

  // Roadmap routes
  app.use(`${env.API_PREFIX}/roadmaps`, roadmapRoutes)

  // Institutions routes
  app.use(`${env.API_PREFIX}/institutions`, institutionsRoutes)

  // Scholarships routes
  app.use(`${env.API_PREFIX}/scholarships`, scholarshipsRoutes)
  app.use(`${env.API_PREFIX}/*`, (_req: Request, res: Response) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'The requested resource was not found.',
      },
    })
  })

  // Serve frontend build in production
  if (env.NODE_ENV === 'production') {
    const path = new URL('../frontend/dist', import.meta.url).pathname
    app.use(express.static(path))

    // Fallback to index.html for SPA routing
    app.get('/', (_req: Request, res: Response) => {
      res.sendFile(path + '/index.html')
    })
  }

  // Error handling (must be last)
  app.use(errorHandler)

  return app
}

export default createApp()
