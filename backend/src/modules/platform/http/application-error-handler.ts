import type { ErrorRequestHandler } from 'express';
import { ApplicationError } from '../../../shared/application-error.js';

export const applicationErrorHandler: ErrorRequestHandler = (error, _request, response, next) => {
  if (error instanceof ApplicationError) {
    return response
      .status(error.status)
      .json({ error: { code: error.code, message: error.message } });
  }
  next(error);
};
