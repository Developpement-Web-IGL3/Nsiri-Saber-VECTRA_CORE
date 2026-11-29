import { z } from 'zod';

const createFields = {
  paysId: z.number().int().positive(),
  ville: z.string().trim().min(2).max(100),
  nomEntrepot: z.string().trim().min(2).max(140),
  capaciteActuelle: z.number().int().min(0).default(0),
  capaciteTotale: z.number().int().positive(),
  responsableSite: z.string().trim().min(2).max(120),
};

export const createWarehouseSchema = z
  .object(createFields)
  .strict()
  .refine((value) => value.capaciteActuelle <= value.capaciteTotale, {
    path: ['capaciteActuelle'],
    message: 'La capacité actuelle ne peut pas dépasser la capacité totale.',
  });

export const updateWarehouseSchema = z
  .object({
    paysId: createFields.paysId.optional(),
    ville: createFields.ville.optional(),
    nomEntrepot: createFields.nomEntrepot.optional(),
    capaciteActuelle: z.number().int().min(0).optional(),
    capaciteTotale: createFields.capaciteTotale.optional(),
    responsableSite: createFields.responsableSite.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Au moins un champ doit être fourni.',
  });

export const warehouseIdParamsSchema = z.object({ id: z.coerce.number().int().positive() });
export const warehouseListQuerySchema = z.object({
  paysId: z.coerce.number().int().positive().optional(),
});
export const warehouseAssignmentsSchema = z
  .object({
    userIds: z
      .array(z.number().int().positive())
      .refine((ids) => new Set(ids).size === ids.length, {
        message: 'La liste contient des utilisateurs en double.',
      }),
  })
  .strict();

export type CreateWarehouseInput = z.infer<typeof createWarehouseSchema>;
export type UpdateWarehouseInput = z.infer<typeof updateWarehouseSchema>;
