import type { CreateAllowedDomainRequest, CreateAllowedDomainResponse, AllowedDomainRepository } from '../../types';

export interface CreateAllowedDomainDeps {
  readonly allowedDomainRepository: AllowedDomainRepository;
}

export type CreateAllowedDomainCommand = (
  payload: CreateAllowedDomainRequest,
) => Promise<CreateAllowedDomainResponse>;

export const createCreateAllowedDomainCommand = (
  deps: CreateAllowedDomainDeps,
): CreateAllowedDomainCommand => {
  const { allowedDomainRepository } = deps;

  return async (payload: CreateAllowedDomainRequest): Promise<CreateAllowedDomainResponse> => {
    const { domain } = payload;
    await allowedDomainRepository.upsert(domain);

    return { domain };
  };
};
