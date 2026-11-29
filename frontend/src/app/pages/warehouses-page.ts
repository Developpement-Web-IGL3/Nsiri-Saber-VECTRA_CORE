import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { CountryService } from '../core/countries/country.service';
import { Country } from '../core/countries/country.models';
import { WarehouseService } from '../core/warehouses/warehouse.service';
import { Warehouse } from '../core/warehouses/warehouse.models';

@Component({
  selector: 'app-warehouses-page',
  imports: [RouterLink],
  template: `
    <section class="page-wrap">
      <a routerLink="/pays" class="text-xs font-medium text-slate-500 hover:text-cyan-200"
        >← Pays</a
      >
      <header
        class="page-heading"
      >
        <div>
          <p class="eyebrow">
            RÉSEAU · SITES LOGISTIQUES
          </p>
          <h1>
            {{ country()?.nomPays ?? 'Entrepôts' }}
          </h1>
          <p class="page-subtitle">
            {{
              country()
                ? 'Entrepôts rattachés à ce territoire.'
                : 'Vue d’ensemble des sites logistiques de votre entreprise.'
            }}
          </p>
        </div>
        @if (canManage()) {
          @if (countryId()) {
            <a
              [routerLink]="['/pays', countryId(), 'entrepots', 'nouveau']"
              class="button button-primary"
              >Ajouter un entrepôt</a
            >
          } @else {
            <a
              routerLink="/pays"
              class="button button-secondary"
              >Choisir un pays</a
            >
          }
        }
      </header>

      <section class="filter-bar warehouse-filters">
        <label class="search-field"
          ><span aria-hidden="true">⌕</span><input
            type="search"
            aria-label="Rechercher un site"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
            placeholder="Nom, ville, pays ou responsable"
        /></label>
        <p class="record-count">
          {{ filteredWarehouses().length }} site(s) actif(s)
        </p>
      </section>
      @if (error()) {
        <div
          class="callout callout-error"
          role="alert"
        >
          {{ error() }}
        </div>
      }
      @if (loading()) {
        <div
          class="loading-panel"
          role="status"
        >
          Chargement des sites…
        </div>
      } @else if (!warehouses().length) {
        <section
          class="empty-panel"
        >
          <div
            class="empty-symbol"
          >
            WH
          </div>
          <h2>Aucun entrepôt actif</h2>
          <p>
            Les sites actifs de votre réseau apparaîtront ici. Sélectionnez un pays pour ajouter un
            site.
          </p>
          @if (canManage()) {
            <a
              routerLink="/pays"
              class="button button-secondary"
              >Parcourir les pays</a
            >
          }
        </section>
      } @else if (!filteredWarehouses().length) {
        <p class="empty-panel">
          Aucun site ne correspond à « {{ query() }} ».
        </p>
      } @else {
        <section class="warehouse-grid">
          @for (warehouse of filteredWarehouses(); track warehouse.id) {
            <article
              class="warehouse-card"
            >
              <div class="warehouse-card-head">
                <div class="flex min-w-0 items-start gap-3">
                  <span
                    class="warehouse-symbol"
                    >{{ warehouse.pays.codeIso }}</span
                  >
                  <div class="min-w-0">
                    <h2>{{ warehouse.nomEntrepot }}</h2>
                    <p class="warehouse-location">
                      {{ warehouse.ville }} · {{ warehouse.pays.nomPays }}
                    </p>
                  </div>
                </div>
                <a
                  [routerLink]="['/entrepots', warehouse.id]"
                  class="shrink-0 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-700 hover:text-cyan-200"
                  >Détails</a
                >
              </div>
              <div class="warehouse-capacity">
                <div class="mb-2 flex justify-between text-xs">
                  <span class="text-slate-500">Capacité occupée</span
                  ><span class="tabular-nums text-slate-300"
                    >{{ warehouse.capaciteActuelle }} / {{ warehouse.capaciteTotale }} unités</span
                  >
                </div>
                <div class="h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div
                    class="h-full rounded-full bg-cyan-500 transition-[width]"
                    [style.width.%]="capacityPercent(warehouse)"
                  ></div>
                </div>
                <div
                  class="mt-4 flex items-center justify-between gap-3 border-t border-slate-800 pt-3"
                >
                  <p class="truncate text-xs text-slate-500">
                    Responsable ·
                    <span class="text-slate-300">{{ warehouse.responsableSite }}</span>
                  </p>
                  @if (canManage()) {
                    <div class="flex shrink-0 gap-3">
                      <a
                        [routerLink]="[
                          '/pays',
                          warehouse.paysId,
                          'entrepots',
                          warehouse.id,
                          'modifier',
                        ]"
                        class="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                        >Modifier</a
                      ><button
                        type="button"
                        class="text-xs text-slate-500 hover:text-rose-300"
                        (click)="archive(warehouse)"
                      >
                        Archiver
                      </button>
                    </div>
                  }
                </div>
              </div>
            </article>
          }
        </section>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .field {
        display: block;
        width: 100%;
        margin-top: 0.5rem;
        border: 1px solid #dfe4ea;
        border-radius: 0.75rem;
        background: #ffffff;
        padding: 0.7rem 0.85rem;
        color: #26354b;
        outline: none;
      }
      .field:focus {
        border-color: #7483dc;
        box-shadow: 0 0 0 3px rgb(83 102 214 / 0.12);
      }
      .field::placeholder {
        color: #8490a2;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WarehousesPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(WarehouseService);
  private readonly countries = inject(CountryService);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  readonly countryId = signal<number | null>(null);
  readonly country = signal<Country | null>(null);
  readonly warehouses = signal<Warehouse[]>([]);
  readonly query = signal('');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly canManage = signal(this.auth.user()?.role === 'PDG');
  readonly filteredWarehouses = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();
    return this.warehouses().filter(
      (warehouse) =>
        !query ||
        [
          warehouse.nomEntrepot,
          warehouse.ville,
          warehouse.pays.nomPays,
          warehouse.responsableSite,
        ].some((value) => value.toLocaleLowerCase().includes(query)),
    );
  });

  ngOnInit(): void {
    const rawCountryId = this.route.snapshot.paramMap.get('paysId');
    const id = rawCountryId ? Number(rawCountryId) : null;
    this.countryId.set(id);
    const countryRequest = id ? this.countries.get(id) : of(null);
    this.loading.set(true);
    this.error.set('');
    forkJoin({ country: countryRequest, warehouses: this.service.list(id ?? undefined) })
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.country.set(result.country);
          this.warehouses.set(result.warehouses);
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  capacityPercent(warehouse: Warehouse): number {
    return Math.min(100, Math.round((warehouse.capaciteActuelle / warehouse.capaciteTotale) * 100));
  }

  archive(warehouse: Warehouse): void {
    if (
      !window.confirm(
        `Archiver « ${warehouse.nomEntrepot} » ? Le site sera masqué des listes actives.`,
      )
    )
      return;
    this.service
      .archive(warehouse.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () =>
          this.warehouses.update((list) => list.filter((entry) => entry.id !== warehouse.id)),
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
