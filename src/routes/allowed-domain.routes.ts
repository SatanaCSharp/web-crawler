import { Router } from 'express';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../middleware/async-handler';
import { createAllowedDomainBodySchema } from '../presentation/validation/allowed-domain.schema';
import type { createAllowedDomainController } from '../presentation/controllers/allowed-domain.controller';

export const createAllowedDomainRoutes = (
  controller: ReturnType<typeof createAllowedDomainController>,
): Router => {
  const router = Router();

  router.post(
    '/allowed-domains',
    validate(createAllowedDomainBodySchema),
    asyncHandler(controller.create),
  );

  return router;
};
