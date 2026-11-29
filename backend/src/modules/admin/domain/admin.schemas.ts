import { z } from 'zod';

export const createCompanySchema = z
  .object({
    nom: z.string().trim().min(2).max(120),
  })
  .strict();

export const updateUserSchema = z
  .object({
    status: z.enum(['EN_ATTENTE', 'ACTIF', 'SUSPENDU']).optional(),
    role: z.enum(['PDG', 'CHEF_EQUIPE', 'EMPLOYE']).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Au moins un champ doit être fourni.',
  });

export const idParamsSchema = z.object({ id: z.coerce.number().int().positive() });
export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
