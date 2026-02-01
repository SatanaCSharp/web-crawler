import type { Request, Response, NextFunction } from 'express';
import { createChildLogger } from '../config/logger';
import { ApplicationError, AssertionError } from '../utils/errors';

const log = createChildLogger('http');

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof ApplicationError) {
    log.warn({ err }, 'application error');
    res.status(400).json({ error: err.message });
    return;
  }

  if (err instanceof AssertionError) {
    log.error({ err }, 'assertion error');
    res.status(500).json({ error: 'Internal Server Error' });
    return;
  }

  log.error({ err }, 'unhandled request error');
  res.status(500).json({ error: 'Internal Server Error' });
};
