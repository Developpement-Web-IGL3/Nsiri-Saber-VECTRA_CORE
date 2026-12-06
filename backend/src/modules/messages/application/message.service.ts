import { prisma } from '../../../infrastructure/database/prisma-client.js';
import { ApplicationError } from '../../../shared/application-error.js';
import type { SendMessageInput } from '../domain/message.schemas.js';

const personFields = { id: true, nomComplet: true, username: true } as const;
const messageFields = {
  id: true,
  companyId: true,
  senderId: true,
  recipientId: true,
  sujet: true,
  contenu: true,
  luAt: true,
  createdAt: true,
  sender: { select: personFields },
  recipient: { select: personFields },
} as const;

export const messagePeopleWhere = (companyId: number, currentUserId: number) => ({
  companyId,
  status: 'ACTIF' as const,
  id: { not: currentUserId },
});

export const messageInboxWhere = (companyId: number, userId: number) => ({
  companyId,
  recipientId: userId,
});
export const messageSentWhere = (companyId: number, userId: number) => ({
  companyId,
  senderId: userId,
});
export const messageRecipientWhere = (recipientId: number, companyId: number) => ({
  id: recipientId,
  companyId,
  status: 'ACTIF' as const,
});
export const messageReadWhere = (id: number, companyId: number, recipientId: number) => ({
  id,
  companyId,
  recipientId,
  luAt: null,
});
export const receivedMessageWhere = (id: number, companyId: number, recipientId: number) => ({
  id,
  companyId,
  recipientId,
});

export function listMessagePeople(companyId: number, currentUserId: number) {
  return prisma.user.findMany({
    where: messagePeopleWhere(companyId, currentUserId),
    select: personFields,
    orderBy: { nomComplet: 'asc' },
  });
}

export function listInbox(companyId: number, recipientId: number) {
  return prisma.message.findMany({
    where: messageInboxWhere(companyId, recipientId),
    select: messageFields,
    orderBy: { createdAt: 'desc' },
  });
}

export function listSentMessages(companyId: number, senderId: number) {
  return prisma.message.findMany({
    where: messageSentWhere(companyId, senderId),
    select: messageFields,
    orderBy: { createdAt: 'desc' },
  });
}

export async function sendMessage(companyId: number, senderId: number, input: SendMessageInput) {
  if (input.recipientId === senderId) {
    throw new ApplicationError(
      404,
      'MESSAGE_RECIPIENT_NOT_FOUND',
      'Destinataire introuvable dans votre entreprise.',
    );
  }
  const recipient = await prisma.user.findFirst({
    where: messageRecipientWhere(input.recipientId, companyId),
    select: { id: true },
  });
  if (!recipient) {
    throw new ApplicationError(
      404,
      'MESSAGE_RECIPIENT_NOT_FOUND',
      'Destinataire introuvable dans votre entreprise.',
    );
  }
  return prisma.message.create({
    data: {
      companyId,
      senderId,
      recipientId: recipient.id,
      sujet: input.sujet,
      contenu: input.contenu,
    },
    select: messageFields,
  });
}

export async function markReceivedMessageRead(id: number, companyId: number, recipientId: number) {
  await prisma.message.updateMany({
    where: messageReadWhere(id, companyId, recipientId),
    data: { luAt: new Date() },
  });
  const message = await prisma.message.findFirst({
    where: receivedMessageWhere(id, companyId, recipientId),
    select: messageFields,
  });
  if (!message)
    throw new ApplicationError(404, 'MESSAGE_NOT_RECEIVED', 'Message reçu introuvable.');
  return message;
}
