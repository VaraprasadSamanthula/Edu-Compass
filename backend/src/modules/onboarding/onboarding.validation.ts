import { z } from 'zod'

export const studentOnboardingSchema = z.object({
  school_id: z.string().uuid('Invalid school ID'),
  class_level: z.enum(['8', '9', '10', '11', '12'], {
    errorMap: () => ({ message: 'Invalid class level' }),
  }),
})

export const mentorOnboardingSchema = z.object({
  specializations: z
    .array(z.string().min(2).max(100))
    .min(1, 'At least one specialization is required')
    .max(5, 'Maximum 5 specializations allowed'),
  years_of_experience: z
    .number()
    .min(0, 'Years of experience cannot be negative')
    .max(60, 'Years of experience cannot exceed 60'),
  bio: z.string().max(500, 'Bio cannot exceed 500 characters').optional(),
})
