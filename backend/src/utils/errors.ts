export interface AppErrorOptions {
  code: string
  message: string
  statusCode: number
  details?: Record<string, unknown>
}

export class AppError extends Error {
  code: string
  statusCode: number
  details?: Record<string, unknown>

  constructor({ code, message, statusCode, details }: AppErrorOptions) {
    super(message)
    this.code = code
    this.statusCode = statusCode
    this.details = details
    this.name = 'AppError'
  }

  toJSON() {
    return {
      code: this.code,
      message: this.message,
      ...(this.details && { details: this.details }),
    }
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError
}
