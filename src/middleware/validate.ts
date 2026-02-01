import type { Request, Response, NextFunction } from 'express';
import type { AnyObject, Maybe, ObjectSchema} from 'yup';
import { ApplicationError } from '../utils/errors';

export const validate = <T>(schema: ObjectSchema<Maybe<AnyObject>,T>) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.body = schema.validateSync(req.body as unknown, {
        abortEarly: false,
        stripUnknown: true,
      }) as T;
      next();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new ApplicationError(message);
    }
  };
