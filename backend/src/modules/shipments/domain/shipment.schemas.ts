import { z } from 'zod';

const shipmentFields = {
  referenceCargaison: z.string().trim().min(3).max(80),
  entrepotDepartId: z.number().int().positive(),
  entrepotArriveeId: z.number().int().positive(),
  valeurMarchandise: z.number().finite().positive(),
  volumeUnites: z.number().int().positive(),
  statut: z
    .enum(['EN_PREPARATION', 'EN_TRANSIT', 'DEDOUANEMENT', 'LIVRE'])
    .default('EN_PREPARATION'),
  dateExpedition: z.iso
    .datetime({ offset: true, local: true })
    .transform((value) => new Date(value))
    .optional(),
};

export const createShipmentSchema = z
  .object(shipmentFields)
  .strict()
  .refine((value) => value.entrepotDepartId !== value.entrepotArriveeId, {
    path: ['entrepotArriveeId'],
    message: 'Le site de départ doit être différent du site d’arrivée.',
  });

export const updateShipmentSchema = z
  .object({
    referenceCargaison: shipmentFields.referenceCargaison.optional(),
    entrepotDepartId: shipmentFields.entrepotDepartId.optional(),
    entrepotArriveeId: shipmentFields.entrepotArriveeId.optional(),
    valeurMarchandise: shipmentFields.valeurMarchandise.optional(),
    volumeUnites: shipmentFields.volumeUnites.optional(),
    statut: z.enum(['EN_PREPARATION', 'EN_TRANSIT', 'DEDOUANEMENT', 'LIVRE']).optional(),
    dateExpedition: z.iso
      .datetime({ offset: true, local: true })
      .transform((value) => new Date(value))
      .optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Au moins un champ doit être fourni.',
  });

export const shipmentIdParamsSchema = z.object({ id: z.coerce.number().int().positive() });
export const warehouseShipmentParamsSchema = z.object({
  warehouseId: z.coerce.number().int().positive(),
});
export const shipmentListQuerySchema = z
  .object({
    statut: z.enum(['EN_PREPARATION', 'EN_TRANSIT', 'DEDOUANEMENT', 'LIVRE']).optional(),
    search: z.string().trim().max(100).optional(),
  })
  .strict();
export const warehouseShipmentQuerySchema = shipmentListQuerySchema
  .extend({
    direction: z.enum(['incoming', 'outgoing', 'all']).default('all'),
  })
  .strict();

export type CreateShipmentInput = z.infer<typeof createShipmentSchema>;
export type UpdateShipmentInput = z.infer<typeof updateShipmentSchema>;
export type ShipmentListQuery = z.infer<typeof shipmentListQuerySchema>;
export type WarehouseShipmentQuery = z.infer<typeof warehouseShipmentQuerySchema>;
