export interface Country {
  id: number;
  nomPays: string;
  codeIso: string;
  taxeDouanierePourcentage: number;
  directeurZone: string;
  budgetInfrastructure: number;
  createdAt: string;
  updatedAt: string;
}

export interface CountryInput {
  nomPays: string;
  codeIso: string;
  taxeDouanierePourcentage: number;
  directeurZone: string;
  budgetInfrastructure: number;
}
