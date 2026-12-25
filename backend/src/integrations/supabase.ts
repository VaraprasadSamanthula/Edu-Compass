import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { getEnv } from '../config/env'
import logger from '../utils/logger'

// Supabase configuration from environment
const envSchema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string(),
})

let supabaseClient: ReturnType<typeof createClient> | null = null

export function initializeSupabase() {
  try {
    const { SUPABASE_URL, SUPABASE_ANON_KEY } = envSchema.parse(process.env)

    // Create Supabase client for server-side operations
    // Using anon key for user-scoped operations (RLS handles authorization)
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    logger.info('✓ Supabase client initialized')
    return supabaseClient
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missing = error.issues
        .map((issue) => issue.path.join('.'))
        .join(', ')
      logger.error(`Missing Supabase configuration: ${missing}`)
      logger.error('Required environment variables:')
      logger.error('  SUPABASE_URL=https://your-project.supabase.co')
      logger.error('  SUPABASE_ANON_KEY=your_public_anon_key')
    } else {
      logger.error('Failed to initialize Supabase client', error)
    }
    throw error
  }
}

export function getSupabaseClient() {
  if (!supabaseClient) {
    initializeSupabase()
  }
  return supabaseClient!
}

// Create authenticated Supabase client for server-side operations with user context
export function createAuthenticatedSupabaseClient(accessToken: string) {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = z
    .object({
      SUPABASE_URL: z.string().url(),
      SUPABASE_ANON_KEY: z.string(),
    })
    .parse(process.env)

  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  })
}
