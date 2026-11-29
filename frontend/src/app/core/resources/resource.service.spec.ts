import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Resource, ResourceInput, ResourceStatus } from './resource.models';
import { ResourceService } from './resource.service';

describe('ResourceService', () => {
  let service: ResourceService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ResourceService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists resources using the tenant inventory endpoint', () => {
    let result: Resource[] = [];
    service.list().subscribe((resources) => (result = resources));
    http.expectOne({ method: 'GET', url: '/api/resources' }).flush([]);
    expect(result).toEqual([]);
  });

  it('creates a resource without accepting tenant identifiers in the input model', () => {
    const input: ResourceInput = {
      nom: 'Terminal mobile',
      categorie: 'Informatique',
      description: null,
      quantite: 1,
      unite: 'unité',
      emplacement: null,
      statut: 'DISPONIBLE' satisfies ResourceStatus,
    };
    let result: Resource | undefined;
    service.create(input).subscribe((resource) => (result = resource));
    const request = http.expectOne({ method: 'POST', url: '/api/resources' });
    expect(request.request.body).toEqual(input);
    request.flush({ id: 3, companyId: 4, createdById: 7, ...input, createdAt: '', updatedAt: '' });
    expect(result?.id).toBe(3);
  });

  it('updates the full resource with PUT and deletes by tenant-scoped resource id', () => {
    const input: ResourceInput = {
      nom: 'Terminal mobile',
      categorie: 'Informatique',
      description: null,
      quantite: 3,
      unite: 'unité',
      emplacement: 'Bureau 2',
      statut: 'UTILISEE',
    };
    service.update(9, input).subscribe();
    const update = http.expectOne({ method: 'PUT', url: '/api/resources/9' });
    expect(update.request.body).toEqual(input);
    update.flush({ id: 9, companyId: 4, createdById: 7, ...input, createdAt: '', updatedAt: '' });

    let deleted = false;
    service.delete(9).subscribe(() => (deleted = true));
    http.expectOne({ method: 'DELETE', url: '/api/resources/9' }).flush({ id: 9, deleted: true });
    expect(deleted).toBe(true);
  });
});
