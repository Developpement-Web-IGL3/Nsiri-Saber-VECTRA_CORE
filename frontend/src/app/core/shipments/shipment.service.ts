import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Shipment, ShipmentInput, ShipmentStatus } from './shipment.models';

@Injectable({ providedIn: 'root' })
export class ShipmentService {
  private readonly http = inject(HttpClient);
  list(
    filters: {
      warehouseId?: number;
      direction?: 'incoming' | 'outgoing' | 'all';
      statut?: ShipmentStatus;
      search?: string;
    } = {},
  ) {
    let params = new HttpParams();
    if (filters.direction) params = params.set('direction', filters.direction);
    if (filters.statut) params = params.set('statut', filters.statut);
    if (filters.search) params = params.set('search', filters.search);
    const path = filters.warehouseId
      ? `/api/warehouses/${filters.warehouseId}/shipments`
      : '/api/shipments';
    return this.http.get<Shipment[]>(path, { params });
  }
  get(id: number) {
    return this.http.get<Shipment>(`/api/shipments/${id}`);
  }
  create(input: ShipmentInput) {
    return this.http.post<Shipment>('/api/shipments', input);
  }
  update(id: number, input: Partial<ShipmentInput>) {
    return this.http.patch<Shipment>(`/api/shipments/${id}`, input);
  }
  delete(id: number) {
    return this.http.delete<{ id: number; deleted: true }>(`/api/shipments/${id}`);
  }
}
