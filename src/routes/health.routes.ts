import { Router } from 'express';
import type { createHealthController } from '../presentation/controllers/health.controller';

export const createHealthRoutes = (
  controller: ReturnType<typeof createHealthController>,
): Router => {
  const router = Router();

  router.get('/health', controller.health);

  return router;
};
