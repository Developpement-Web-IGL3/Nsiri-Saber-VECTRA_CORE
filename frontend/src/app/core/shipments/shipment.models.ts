export type ShipmentStatus = 'EN_PREPARATION' | 'EN_TRANSIT' | 'DEDOUANEMENT' | 'LIVRE';

export interface Shipment {
  id: number;
  referenceCargaison: string;
  entrepotDepartId: number;
  entrepotArriveeId: number;
  valeurMarchandise: number;
  volumeUnites: number;
  statut: ShipmentStatus;
  dateExpedition: string | null;
  createdAt: string;
  updatedAt: string;
  entrepotDepart: {
    id: number;
    nomEntrepot: string;
    ville: string;
    pays: { nomPays: string; codeIso: string };
  };
  entrepotArrivee: {
    id: number;
    nomEntrepot: string;
    ville: string;
    pays: { nomPays: string; codeIso: string };
  };
}

export interface ShipmentInput {
  referenceCargaison: string;
  entrepotDepartId: number;
  entrepotArriveeId: number;
  valeurMarchandise: number;
  volumeUnites: number;
  statut: ShipmentStatus;
  dateExpedition?: string;
}
