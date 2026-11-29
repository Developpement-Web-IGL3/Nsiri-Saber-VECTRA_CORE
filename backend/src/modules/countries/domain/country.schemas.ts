import { z } from 'zod';

const name = z.string().trim().min(2).max(100);
const iso = z
  .string()
  .trim()
  .length(2)
  .regex(/^[A-Za-z]{2}$/)
  .transform((value) => value.toUpperCase());
const rate = z.number().finite().min(0).max(100);
const director = z.string().trim().min(2).max(120);
const budget = z.number().finite().min(0);

export const createCountrySchema = z
  .object({
    nomPays: name,
    codeIso: iso,
    taxeDouanierePourcentage: rate,
    directeurZone: director,
    budgetInfrastructure: budget,
  })
  .strict();

export const updateCountrySchema = createCountrySchema
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Au moins un champ doit être fourni.',
  });

export const countryIdParamsSchema = z.object({ id: z.coerce.number().int().positive() });
export const countryWarehousesParamsSchema = z.object({
  countryId: z.coerce.number().int().positive(),
});
export type CreateCountryInput = z.infer<typeof createCountrySchema>;
export type UpdateCountryInput = z.infer<typeof updateCountrySchema>;
