import express, { type Router } from 'express';
import { requestLogger } from './middleware/request-logger';
import { errorHandler } from './middleware/error-handler';

export const createApp = (router: Router): express.Application => {
  const app = express();

  app.use(express.json());
  app.use(requestLogger);
  app.use(router);
  app.use(errorHandler);

  return app;
};
