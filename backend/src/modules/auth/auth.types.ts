export interface RegisterRequest {
  email: string
  password: string
  full_name: string
  role: 'student' | 'mentor' | 'guardian'
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  user: {
    id: string
    email: string
    full_name?: string
  }
  session?: {
    access_token: string
    expires_in: number
    type: string
  }
}

export interface CurrentUserResponse {
  id: string
  email: string
  full_name?: string
  role?: string
  role_status?: string
}
