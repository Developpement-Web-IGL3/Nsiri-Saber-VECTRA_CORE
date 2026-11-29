export type ResourceStatus = 'DISPONIBLE' | 'UTILISEE' | 'MAINTENANCE';

export interface Resource {
  id: number;
  companyId: number;
  nom: string;
  categorie: string;
  description: string | null;
  quantite: number;
  unite: string;
  emplacement: string | null;
  statut: ResourceStatus;
  createdById: number;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceInput {
  nom: string;
  categorie: string;
  description: string | null;
  quantite: number;
  unite: string;
  emplacement: string | null;
  statut: ResourceStatus;
}
