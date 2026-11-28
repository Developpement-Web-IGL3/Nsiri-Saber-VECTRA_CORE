export type UserRole = 'ADMIN' | 'PDG' | 'CHEF_EQUIPE' | 'EMPLOYE';
export type UserStatus = 'EN_ATTENTE' | 'ACTIF' | 'SUSPENDU';

export interface AuthUser {
  id: number;
  nomComplet: string;
  username: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  companyId: number | null;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export interface SignupCompany {
  id: number;
  nom: string;
  slug: string;
}

export interface AuthResponse extends AuthSession {}
export interface RegistrationResponse {
  token: string | null;
  user: AuthUser;
}
