export interface AuthenticatedUser {
  id: number;
  role: 'ADMIN' | 'PDG' | 'CHEF_EQUIPE' | 'EMPLOYE';
  status: 'EN_ATTENTE' | 'ACTIF' | 'SUSPENDU';
  companyId: number | null;
}
