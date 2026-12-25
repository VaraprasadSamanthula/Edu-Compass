import { Request, Response, NextFunction } from 'express'
import logger from '../utils/logger'

export function requestLogger(req: Request, _res: Response, next: NextFunction) {
  logger.debug(
    {
      method: req.method,
      url: req.url,
      headers: req.headers,
    },
    'Incoming request'
  )
  next()
}
