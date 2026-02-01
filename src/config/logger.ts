import pino from 'pino';

export const logger = pino({
  transport: process.env.NODE_ENV !== 'production'
    ? { target: 'pino/file', options: { destination: 1 } }
    : undefined,
});

export const createChildLogger = (component: string): pino.Logger =>
  logger.child({ component });
