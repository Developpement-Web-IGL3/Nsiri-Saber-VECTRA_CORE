import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { TeamMember } from './team.models';

@Injectable({ providedIn: 'root' })
export class TeamService {
  private readonly http = inject(HttpClient);

  members() {
    return this.http.get<TeamMember[]>('/api/company/members');
  }
  updateStatus(id: number, status: 'ACTIF' | 'SUSPENDU') {
    return this.http.patch<TeamMember>(`/api/company/members/${id}`, { status });
  }
}
