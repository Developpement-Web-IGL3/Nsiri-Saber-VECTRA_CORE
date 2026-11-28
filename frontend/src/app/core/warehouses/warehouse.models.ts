export interface Warehouse {
  id: number;
  paysId: number;
  ville: string;
  nomEntrepot: string;
  capaciteActuelle: number;
  capaciteTotale: number;
  responsableSite: string;
  archivee: boolean;
  createdAt: string;
  updatedAt: string;
  pays: { nomPays: string; codeIso: string };
}

export interface WarehouseInput {
  paysId: number;
  ville: string;
  nomEntrepot: string;
  capaciteActuelle: number;
  capaciteTotale: number;
  responsableSite: string;
}

export interface WarehouseAssignments {
  candidates: Array<{ id: number; nomComplet: string; email: string }>;
  userIds: number[];
}
