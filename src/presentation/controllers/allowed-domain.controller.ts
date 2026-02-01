import type { Request, Response } from 'express';
import type { CreateAllowedDomainRequest, CreateAllowedDomainResponse } from '../../types';

interface AllowedDomainControllerDeps {
  readonly createAllowedDomainCommand: (
    payload: CreateAllowedDomainRequest,
  ) => Promise<CreateAllowedDomainResponse>;
}

export const createAllowedDomainController = (deps: AllowedDomainControllerDeps) => {
  const { createAllowedDomainCommand } = deps;

  const create = async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as CreateAllowedDomainRequest;
    const response = await createAllowedDomainCommand(payload);
    res.status(201).json(response);
  };

  return Object.freeze({ create });
};
