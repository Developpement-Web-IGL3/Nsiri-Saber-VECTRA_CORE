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
    <main class="text-slate-100">
      <a routerLink="/pays" class="text-xs font-medium text-slate-500 hover:text-cyan-200"
        >← Pays</a
      >
      <header
        class="mt-5 flex flex-wrap items-end justify-between gap-5 border-b border-slate-800 pb-6"
      >
        <div>
          <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
            RÉSEAU · SITES LOGISTIQUES
          </p>
          <h1 class="mt-2 text-3xl font-semibold tracking-tight">
            {{ country()?.nomPays ?? 'Entrepôts' }}
          </h1>
          <p class="mt-2 text-sm text-slate-400">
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
              class="rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-600"
              >Ajouter un entrepôt</a
            >
          } @else {
            <a
              routerLink="/pays"
              class="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-cyan-700"
              >Choisir un pays</a
            >
          }
        }
      </header>

      <section class="mt-6 flex flex-wrap items-end justify-between gap-4">
        <label class="block w-full max-w-md text-sm font-medium text-slate-300"
          >Rechercher un site<input
            class="field"
            type="search"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
            placeholder="Nom, ville, pays ou responsable"
        /></label>
        <p class="pb-2 text-sm text-slate-500">
          {{ filteredWarehouses().length }} site(s) actif(s)
        </p>
      </section>
      @if (error()) {
        <div
          class="mt-5 rounded-xl border border-rose-900 bg-rose-950/50 px-4 py-3 text-sm text-rose-200"
          role="alert"
        >
          {{ error() }}
        </div>
      }
      @if (loading()) {
        <div
          class="mt-8 rounded-2xl border border-slate-800 bg-slate-900/40 p-14 text-center text-sm text-slate-400"
          role="status"
        >
          Chargement des sites…
        </div>
      } @else if (!warehouses().length) {
        <section
          class="mt-8 rounded-2xl border border-dashed border-slate-700 bg-slate-900/30 px-6 py-14 text-center"
        >
          <div
            class="mx-auto grid size-12 place-items-center rounded-2xl border border-cyan-900 bg-cyan-950/50 font-mono text-sm text-cyan-200"
          >
            WH
          </div>
          <h2 class="mt-4 text-lg font-semibold">Aucun entrepôt actif</h2>
          <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            Les sites actifs de votre réseau apparaîtront ici. Sélectionnez un pays pour ajouter un
            site.
          </p>
          @if (canManage()) {
            <a
              routerLink="/pays"
              class="mt-5 inline-flex rounded-lg border border-slate-700 px-4 py-2 text-sm hover:border-cyan-700"
              >Parcourir les pays</a
            >
          }
        </section>
      } @else if (!filteredWarehouses().length) {
        <p class="mt-8 rounded-xl border border-slate-800 p-8 text-center text-sm text-slate-400">
          Aucun site ne correspond à « {{ query() }} ».
        </p>
      } @else {
        <section class="mt-6 grid gap-4 lg:grid-cols-2">
          @for (warehouse of filteredWarehouses(); track warehouse.id) {
            <article
              class="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/45 transition hover:border-slate-700"
            >
              <div class="flex items-start justify-between gap-4 p-5">
                <div class="flex min-w-0 items-start gap-3">
                  <span
                    class="grid size-11 shrink-0 place-items-center rounded-xl border border-slate-700 bg-slate-950 font-mono text-[11px] font-bold tracking-wider text-cyan-200"
                    >{{ warehouse.pays.codeIso }}</span
                  >
                  <div class="min-w-0">
                    <p class="truncate text-lg font-semibold">{{ warehouse.nomEntrepot }}</p>
                    <p class="mt-1 truncate text-sm text-slate-400">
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
              <div class="px-5 pb-4">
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
    </main>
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
        border: 1px solid #334155;
        border-radius: 0.75rem;
        background: #020617;
        padding: 0.7rem 0.85rem;
        color: #f1f5f9;
        outline: none;
      }
      .field:focus {
        border-color: #22d3ee;
        box-shadow: 0 0 0 3px rgb(34 211 238 / 0.12);
      }
      .field::placeholder {
        color: #64748b;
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
