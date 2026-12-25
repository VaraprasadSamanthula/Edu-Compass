/**
 * Shared types used across frontend and backend
 */

export interface HealthResponse {
  status: 'ok' | 'error'
  timestamp: string
  service: string
  version: string
}

export interface ApiErrorResponse {
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}
