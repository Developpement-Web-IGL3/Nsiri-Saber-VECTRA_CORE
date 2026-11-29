import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Country, CountryInput } from './country.models';

@Injectable({ providedIn: 'root' })
export class CountryService {
  private readonly http = inject(HttpClient);
  list() {
    return this.http.get<Country[]>('/api/countries');
  }
  get(id: number) {
    return this.http.get<Country>(`/api/countries/${id}`);
  }
  create(input: CountryInput) {
    return this.http.post<Country>('/api/countries', input);
  }
  update(id: number, input: CountryInput) {
    return this.http.put<Country>(`/api/countries/${id}`, input);
  }
  delete(id: number) {
    return this.http.delete<{ id: number; deleted: true }>(`/api/countries/${id}`);
  }
}
