import { UserRole, UserStatus } from '../auth/auth.models';

export interface TeamMember {
  id: number;
  nomComplet: string;
  username: string;
  email: string;
  role: Exclude<UserRole, 'ADMIN'>;
  status: UserStatus;
  createdAt: string;
}
