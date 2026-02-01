import * as yup from 'yup';
import type { CreateAllowedDomainRequest } from '../../types';

/** Hostname pattern: labels separated by dots, e.g. example.com */
const hostnameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*$/;

export const createAllowedDomainBodySchema = yup.object<CreateAllowedDomainRequest>({
  domain: yup.string().matches(hostnameRegex).required(),
}).required();
