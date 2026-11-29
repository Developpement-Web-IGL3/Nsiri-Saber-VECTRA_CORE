import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Resource, ResourceInput } from './resource.models';

@Injectable({ providedIn: 'root' })
export class ResourceService {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<Resource[]>('/api/resources');
  }
  create(input: ResourceInput) {
    return this.http.post<Resource>('/api/resources', input);
  }
  update(id: number, input: ResourceInput) {
    return this.http.put<Resource>(`/api/resources/${id}`, input);
  }
  delete(id: number) {
    return this.http.delete<{ id: number; deleted: true }>(`/api/resources/${id}`);
  }
}
