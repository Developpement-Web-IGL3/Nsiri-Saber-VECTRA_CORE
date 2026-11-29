import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Warehouse, WarehouseAssignments, WarehouseInput } from './warehouse.models';

@Injectable({ providedIn: 'root' })
export class WarehouseService {
  private readonly http = inject(HttpClient);

  list(paysId?: number) {
    const params = paysId === undefined ? undefined : new HttpParams().set('paysId', paysId);
    return this.http.get<Warehouse[]>('/api/warehouses', { params });
  }
  get(id: number) {
    return this.http.get<Warehouse>(`/api/warehouses/${id}`);
  }
  create(input: WarehouseInput) {
    return this.http.post<Warehouse>('/api/warehouses', input);
  }
  update(id: number, input: Partial<WarehouseInput>) {
    return this.http.patch<Warehouse>(`/api/warehouses/${id}`, input);
  }
  archive(id: number) {
    return this.http.delete<{ id: number; archivee: true }>(`/api/warehouses/${id}`);
  }
  assignments(id: number) {
    return this.http.get<WarehouseAssignments>(`/api/warehouses/${id}/assignments`);
  }
  setAssignments(id: number, userIds: number[]) {
    return this.http.put<{ warehouseId: number; userIds: number[] }>(
      `/api/warehouses/${id}/assignments`,
      { userIds },
    );
  }
}
