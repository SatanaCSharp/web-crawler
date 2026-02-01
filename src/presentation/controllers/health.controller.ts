import type { Request, Response } from 'express';

export const createHealthController = () => {
  const health = (_req: Request, res: Response): void => {
    res.json({ status: 'ok' });
  };

  return Object.freeze({ health });
};
