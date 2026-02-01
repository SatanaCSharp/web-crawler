import type { Request, Response, NextFunction } from 'express';
import { createChildLogger } from '../config/logger';

const log = createChildLogger('http');

export const requestLogger = (req: Request, _res: Response, next: NextFunction): void => {
  log.info({ method: req.method, url: req.url }, 'request');
  next();
};
