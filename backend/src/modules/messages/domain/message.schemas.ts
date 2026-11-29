import { z } from 'zod';

export const sendMessageSchema = z
  .object({
    recipientId: z.coerce.number().int().positive(),
    sujet: z.string().trim().min(1).max(160),
    contenu: z.string().trim().min(1).max(10_000),
  })
  .strict();

export const messageIdParamsSchema = z.object({ id: z.coerce.number().int().positive() }).strict();

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
