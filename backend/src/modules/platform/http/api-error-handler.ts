import type { ErrorRequestHandler } from 'express';

export const apiErrorHandler: ErrorRequestHandler = (error, request, response, next) => {
  if (response.headersSent) return next(error);

  const errorType = error instanceof Error ? error.name : 'UnknownError';
  console.error(
    JSON.stringify({
      level: 'error',
      event: 'request_failed',
      method: request.method,
      path: request.path,
      errorType,
    }),
  );
  response
    .status(500)
    .json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' } });
};
