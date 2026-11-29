import { z } from 'zod';

export const teamMemberParamsSchema = z
  .object({
    id: z.coerce.number().int().positive(),
  })
  .strict();

export const updateTeamMemberSchema = z
  .object({
    status: z.enum(['ACTIF', 'SUSPENDU']),
  })
  .strict();

export type UpdateTeamMemberInput = z.infer<typeof updateTeamMemberSchema>;
