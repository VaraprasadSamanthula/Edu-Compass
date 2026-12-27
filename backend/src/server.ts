import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// FIRST: Load .env.local - must happen before ANY other module initialization
const envPath = path.resolve(__dirname, '../../.env.local')
dotenv.config({ path: envPath })

// SECOND: Now import everything else
import app from './app'
import { getEnv } from './config/env'
import logger from './utils/logger'

const env = getEnv()

const server = app.listen(env.PORT, () => {
  logger.info(
    {
      port: env.PORT,
      environment: env.NODE_ENV,
    },
    `✓ Server running on http://localhost:${env.PORT}`
  )
})

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server')
  server.close(() => {
    logger.info('HTTP server closed')
    process.exit(0)
  })
})

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server')
  server.close(() => {
    logger.info('HTTP server closed')
    process.exit(0)
  })
})
