import { ShipmentStatus } from '../shipments/shipment.models';

export interface DashboardOverview {
  generatedAt: string;
  sites: {
    nombreActif: number;
    capaciteOccupee: number;
    capaciteTotale: number;
    tauxOccupationPourcentage: number;
    alertes: {
      id: number;
      nomEntrepot: string;
      ville: string;
      pays: { id: number; nomPays: string; codeIso: string };
      capaciteActuelle: number;
      capaciteTotale: number;
      tauxOccupationPourcentage: number;
    }[];
  };
  expeditions: {
    nombreActif: number;
    valeurDeclareeActive: number;
    droitsDouaniersEstimes: number;
    repartitionStatuts: { statut: ShipmentStatus; nombre: number }[];
    repartitionPaysArrivee: {
      id: number;
      nomPays: string;
      codeIso: string;
      nombreExpeditions: number;
      valeurDeclaree: number;
      droitsEstimes: number;
    }[];
    recentes: {
      id: number;
      referenceCargaison: string;
      statut: ShipmentStatus;
      valeurMarchandise: number;
      updatedAt: string;
      entrepotDepart: { nomEntrepot: string; ville: string };
      entrepotArrivee: { nomEntrepot: string; ville: string };
    }[];
  };
}
