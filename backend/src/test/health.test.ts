import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app'

describe('Health Endpoint', () => {
  it('GET /api/health should return 200', async () => {
    const response = await request(app).get('/api/health')
    expect(response.status).toBe(200)
    expect(response.body).toHaveProperty('status', 'ok')
    expect(response.body).toHaveProperty('service', 'edu-compass-backend')
  })

  it('GET /api/unknown should return 404', async () => {
    const response = await request(app).get('/api/unknown')
    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty('error.code', 'NOT_FOUND')
  })
})
