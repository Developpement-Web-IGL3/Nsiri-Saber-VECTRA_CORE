import { UserRole, UserStatus } from '../auth/auth.models';

export interface AdminCompany {
  id: number;
  nom: string;
  slug: string;
  active: boolean;
  createdAt: string;
  _count?: { users: number };
}

export interface AdminUser {
  id: number;
  nomComplet: string;
  username: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  companyId: number | null;
  company: { nom: string } | null;
}

export type EditableUserRole = Exclude<UserRole, 'ADMIN'>;
export interface UserDraft {
  role: EditableUserRole | 'ADMIN';
  status: UserStatus;
}
