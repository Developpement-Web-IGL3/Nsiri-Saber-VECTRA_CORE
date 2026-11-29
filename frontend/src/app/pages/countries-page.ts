import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { CountryService } from '../core/countries/country.service';
import { Country } from '../core/countries/country.models';
import { WarehouseService } from '../core/warehouses/warehouse.service';

@Component({
  selector: 'app-countries-page',
  imports: [RouterLink, DecimalPipe],
  template: `
    <section class="page-wrap">
      <header class="page-heading"><div><p class="eyebrow">RÉSEAU INTERNATIONAL</p><h1>Marchés & pays</h1><p class="page-subtitle">Pilotez l’empreinte logistique et les paramètres économiques de chaque zone.</p></div>@if (canManage()) { <a class="button button-primary" routerLink="/pays/nouveau"><span class="plus">+</span> Ajouter un pays</a> }</header>
      <div class="summary-strip"><div><strong>{{ countries().length }}</strong><span>Marchés connectés</span></div><div><strong>{{ warehousesCount() }}</strong><span>Entrepôts actifs</span></div><div><strong>{{ averageDuty() | number:'1.1-1' }}%</strong><span>Taux douanier moyen</span></div><div class="summary-note"><span class="summary-note-icon">◎</span><span><strong>Couverture multi-zone</strong><small>Indicateurs calculés depuis les données de l’API</small></span></div></div>
      @if (error()) { <div class="callout callout-error" role="alert">{{ error() }} <button class="button button-secondary" type="button" (click)="load()">Réessayer</button></div> }
      @if (success()) { <div class="callout callout-success" role="status">{{ success() }}</div> }
      <div class="filter-bar"><label class="search-field"><span aria-hidden="true">⌕</span><input type="search" [value]="query()" (input)="query.set($any($event.target).value)" placeholder="Nom, ISO ou responsable" aria-label="Rechercher un pays"></label><span class="record-count">{{ filteredCountries().length }} marchés</span></div>
      @if (loading()) { <div class="loading-panel"><span class="spinner"></span>Chargement des marchés…</div> }
      <div class="country-grid">@for (country of filteredCountries(); track country.id) {
        <article class="country-card"><header class="country-card-head"><span class="country-monogram">{{ country.codeIso }}</span><a class="text-link" [routerLink]="['/pays', country.id, 'entrepots']">Explorer <span>→</span></a></header><h2>{{ country.nomPays }}</h2><p class="country-director">Zone dirigée par <strong>{{ country.directeurZone }}</strong></p><div class="country-economy"><div><span>Budget infrastructure</span><strong>{{ country.budgetInfrastructure | number:'1.0-0' }}</strong></div><div><span>Taxe douanière</span><strong>{{ country.taxeDouanierePourcentage | number:'1.0-2' }}%</strong></div></div><footer class="country-card-foot"><span>Marché actif</span><span class="country-actions"><a [routerLink]="['/pays', country.id, 'entrepots']">Entrepôts <span>↗</span></a>@if (canManage()) { <a class="table-action" [routerLink]="['/pays', country.id, 'modifier']">Modifier</a><button class="table-action danger-text" type="button" (click)="remove(country)">Supprimer</button> }</span></footer></article>
      } @empty { @if (!loading()) { <div class="empty-panel"><span class="empty-symbol">◎</span><h2>{{ query() ? 'Aucun résultat' : 'Aucun marché enregistré' }}</h2><p>{{ query() ? 'Essayez avec un autre nom, code ISO ou responsable.' : 'Ajoutez un pays pour commencer à structurer votre réseau logistique.' }}</p>@if (canManage() && !query()) { <a class="button button-primary" routerLink="/pays/nouveau">Ajouter le premier pays</a> }</div> } }</div>
      <p class="page-subtitle">Les budgets sont affichés dans l’unité monétaire saisie par votre entreprise.</p>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .search {
        display: block;
        width: 100%;
        border: 1px solid #dfe4ea;
        border-radius: 0.75rem;
        background: #ffffff;
        padding: 0.75rem 0.875rem 0.75rem 2.35rem;
        color: #26354b;
        outline: none;
      }
      .search:focus {
        border-color: #7483dc;
        box-shadow: 0 0 0 3px rgb(83 102 214 / 0.12);
      }
      .search::placeholder {
        color: #8490a2;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountriesPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly countryService = inject(CountryService);
  private readonly warehouseService = inject(WarehouseService);
  private readonly auth = inject(AuthService);
  readonly countries = signal<Country[]>([]);
  readonly warehousesCount = signal(0);
  readonly query = signal('');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly success = signal('');
  readonly canManage = signal(this.auth.user()?.role === 'PDG');
  readonly averageDuty = computed(() => { const items = this.countries(); return items.length ? items.reduce((sum, item) => sum + item.taxeDouanierePourcentage, 0) / items.length : 0; });
  readonly filteredCountries = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();
    if (!query) return this.countries();
    return this.countries().filter((country) =>
      [country.nomPays, country.codeIso, country.directeurZone].some((value) =>
        value.toLocaleLowerCase().includes(query),
      ),
    );
  });

  ngOnInit(): void {
    this.load();
    this.warehouseService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (warehouses) => this.warehousesCount.set(warehouses.length),
        error: () => this.warehousesCount.set(0),
      });
  }

  load(): void {
    this.error.set('');
    this.loading.set(true);
    this.countryService
      .list()
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (countries) => this.countries.set(countries),
        error: (error: Error) => this.error.set(error.message),
      });
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 2 }).format(value);
  }

  remove(country: Country): void {
    if (!window.confirm(`Supprimer le pays « ${country.nomPays} » ?`)) return;
    this.error.set('');
    this.success.set('');
    this.countryService
      .delete(country.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.success.set(`${country.nomPays} a été supprimé.`);
          this.load();
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
