import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AdminCompany, AdminUser, UserDraft } from './admin.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  companies() {
    return this.http.get<AdminCompany[]>('/api/admin/companies');
  }
  users() {
    return this.http.get<AdminUser[]>('/api/admin/users');
  }
  createCompany(nom: string) {
    return this.http.post<AdminCompany>('/api/admin/companies', { nom });
  }
  updateUser(id: number, changes: Partial<UserDraft>) {
    return this.http.patch<AdminUser>(`/api/admin/users/${id}`, changes);
  }
}
