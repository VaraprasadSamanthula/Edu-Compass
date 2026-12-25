import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  API_PREFIX: z.string().default('/api'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),
})

export type EnvConfig = z.infer<typeof envSchema>

let config: EnvConfig | null = null

export function validateEnv(): EnvConfig {
  if (config) return config

  try {
    config = envSchema.parse(process.env)
    return config
  } catch (error) {
    if (error instanceof z.ZodError) {
      const { fieldErrors } = error.flatten()
      const errorMessage = Object.entries(fieldErrors)
        .map(([field, errors]) => `${field}: ${errors?.join(', ')}`)
        .join('\n')

      console.error('Environment validation failed:\n', errorMessage)
    }
    throw error
  }
}

export function getEnv(): EnvConfig {
  if (!config) validateEnv()
  return config!
}
