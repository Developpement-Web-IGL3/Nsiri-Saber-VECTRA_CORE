import { Router, type Response } from 'express';
import { ApplicationError } from '../../../shared/application-error.js';
import { requireAuth, requireRoles } from '../../identity/index.js';
import type { AuthenticatedUser } from '../../../shared/authenticated-user.js';
import {
  listInbox,
  listMessagePeople,
  listSentMessages,
  markReceivedMessageRead,
  sendMessage,
} from '../application/message.service.js';
import { messageIdParamsSchema, sendMessageSchema } from '../domain/message.schemas.js';

export const messageRouter = Router();
messageRouter.use(requireAuth, requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'));

function memberFor(response: Response): AuthenticatedUser {
  const user = response.locals.authUser as AuthenticatedUser | undefined;
  if (!user?.companyId)
    throw new ApplicationError(403, 'COMPANY_REQUIRED', "Un compte d'entreprise est requis.");
  return user;
}

messageRouter.get('/people', async (_request, response, next) => {
  try {
    const user = memberFor(response);
    response.json(await listMessagePeople(user.companyId!, user.id));
  } catch (error) {
    next(error);
  }
});

messageRouter.get('/inbox', async (_request, response, next) => {
  try {
    const user = memberFor(response);
    response.json(await listInbox(user.companyId!, user.id));
  } catch (error) {
    next(error);
  }
});

messageRouter.get('/sent', async (_request, response, next) => {
  try {
    const user = memberFor(response);
    response.json(await listSentMessages(user.companyId!, user.id));
  } catch (error) {
    next(error);
  }
});

messageRouter.post('/', async (request, response, next) => {
  const parsed = sendMessageSchema.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: parsed.error.flatten(),
      },
    });
  try {
    const user = memberFor(response);
    response.status(201).json(await sendMessage(user.companyId!, user.id, parsed.data));
  } catch (error) {
    next(error);
  }
});

messageRouter.patch('/:id/read', async (request, response, next) => {
  const parsed = messageIdParamsSchema.safeParse(request.params);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: parsed.error.flatten(),
      },
    });
  try {
    const user = memberFor(response);
    response.json(await markReceivedMessageRead(parsed.data.id, user.companyId!, user.id));
  } catch (error) {
    next(error);
  }
});
