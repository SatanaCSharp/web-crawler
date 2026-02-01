import { AllowedDomainModel } from '../models/allowed-domain.model';

export const findByDomain = async (domain: string): Promise<string | null> => {
  const doc = await AllowedDomainModel.findOne({ domain }).lean();
  return doc?.domain ?? null;
};

export const ensure = async (domain: string): Promise<void> => {
  await upsert(domain);
};

export const upsert = async (domain: string): Promise<void> => {
  await AllowedDomainModel.findOneAndUpdate(
    { domain },
    { domain },
    { upsert: true },
  );
};
