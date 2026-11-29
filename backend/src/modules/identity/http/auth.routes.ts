import { Router, type ErrorRequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import { loginSchema, registerSchema } from '../domain/auth.schemas.js';
import {
  IdentityError,
  listSignupCompanies,
  login,
  register,
} from '../application/identity.service.js';

export const authRouter = Router();
const registerLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

authRouter.get('/companies', async (_request, response, next) => {
  try {
    response.json(await listSignupCompanies());
  } catch (error) {
    next(error);
  }
});

authRouter.post('/register', registerLimit, async (request, response, next) => {
  const parsed = registerSchema.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.status(201).json(await register(parsed.data));
  } catch (error) {
    next(error);
  }
});

authRouter.post('/login', loginLimit, async (request, response, next) => {
  const parsed = loginSchema.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.json(await login(parsed.data));
  } catch (error) {
    next(error);
  }
});

export const identityErrorHandler: ErrorRequestHandler = (error, _request, response, next) => {
  if (error instanceof IdentityError)
    return response
      .status(error.status)
      .json({ error: { code: error.code, message: error.message } });
  next(error);
};
