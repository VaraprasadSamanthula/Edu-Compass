/**
 * API client for communicating with the backend
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

export async function checkHealth() {
  try {
    const response = await fetch(`${API_URL}/health`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json()
  } catch (error) {
    throw new Error(`Failed to reach API: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}
