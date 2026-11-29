import { z } from 'zod';

const resourceFields = {
  nom: z.string().trim().min(2).max(120),
  categorie: z.string().trim().min(2).max(60),
  description: z.string().trim().max(1000).nullable().optional(),
  quantite: z.number().int().min(0).max(1_000_000),
  unite: z.string().trim().min(1).max(24),
  emplacement: z.string().trim().max(120).nullable().optional(),
  statut: z.enum(['DISPONIBLE', 'UTILISEE', 'MAINTENANCE']),
};

export const createResourceSchema = z
  .object({
    ...resourceFields,
    quantite: resourceFields.quantite.default(1),
    unite: resourceFields.unite.default('unité'),
    statut: resourceFields.statut.default('DISPONIBLE'),
  })
  .strict();

export const updateResourceSchema = z
  .object({
    nom: resourceFields.nom.optional(),
    categorie: resourceFields.categorie.optional(),
    description: resourceFields.description,
    quantite: resourceFields.quantite.optional(),
    unite: resourceFields.unite.optional(),
    emplacement: resourceFields.emplacement,
    statut: resourceFields.statut.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Au moins un champ doit être fourni.',
  });

export const resourceIdParamsSchema = z.object({ id: z.coerce.number().int().positive() }).strict();

export type CreateResourceInput = z.infer<typeof createResourceSchema>;
export type UpdateResourceInput = z.infer<typeof updateResourceSchema>;
