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
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { CountryService } from '../core/countries/country.service';
import { Country } from '../core/countries/country.models';

@Component({
  selector: 'app-countries-page',
  imports: [RouterLink],
  template: `
    <main class="min-h-[70vh] text-slate-100">
      <header class="flex flex-wrap items-end justify-between gap-5 border-b border-slate-800 pb-6">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
            RÉSEAU · CONFIGURATION
          </p>
          <h1 class="mt-2 text-3xl font-semibold tracking-tight">Gestion des pays</h1>
          <p class="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Définissez les marchés, les règles douanières et les responsables régionaux de votre
            entreprise.
          </p>
        </div>
        @if (canManage()) {
          <a
            routerLink="/pays/nouveau"
            class="inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            ><span aria-hidden="true">＋</span> Ajouter un pays</a
          >
        }
      </header>

      <section class="mt-6 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <label class="block text-sm font-medium text-slate-300"
          >Rechercher un pays
          <span class="relative mt-2 block"
            ><span
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
              >⌕</span
            ><input
              class="search"
              type="search"
              [value]="query()"
              (input)="query.set($any($event.target).value)"
              placeholder="Nom, ISO ou responsable"
          /></span>
        </label>
        <p class="pb-2 text-sm text-slate-500">
          <span class="font-semibold text-slate-200">{{ filteredCountries().length }}</span> /
          {{ countries().length }} pays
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
      @if (success()) {
        <div
          class="mt-5 rounded-xl border border-emerald-900 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200"
          role="status"
        >
          {{ success() }}
        </div>
      }

      @if (loading()) {
        <div
          class="mt-8 rounded-2xl border border-slate-800 bg-slate-900/40 px-6 py-16 text-center text-sm text-slate-400"
          role="status"
        >
          Chargement des pays…
        </div>
      } @else if (!countries().length) {
        <section
          class="mt-8 rounded-2xl border border-dashed border-slate-700 bg-slate-900/30 px-6 py-14 text-center"
        >
          <div
            class="mx-auto grid size-12 place-items-center rounded-2xl border border-cyan-900 bg-cyan-950/60 text-lg text-cyan-300"
            aria-hidden="true"
          >
            ◎
          </div>
          <h2 class="mt-4 text-lg font-semibold">Votre réseau commence ici</h2>
          <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            Ajoutez le premier pays pour centraliser les responsables et paramètres douaniers de
            votre entreprise.
          </p>
          @if (canManage()) {
            <a
              routerLink="/pays/nouveau"
              class="mt-5 inline-flex rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium hover:border-cyan-700 hover:text-cyan-200"
              >Créer le premier pays</a
            >
          }
        </section>
      } @else if (!filteredCountries().length) {
        <p
          class="mt-8 rounded-2xl border border-slate-800 bg-slate-900/30 px-6 py-12 text-center text-sm text-slate-400"
        >
          Aucun résultat pour « {{ query() }} ».
        </p>
      } @else {
        <div class="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/45">
          <div
            class="hidden grid-cols-[minmax(15rem,1.4fr)_6rem_minmax(12rem,1fr)_8rem_10rem] gap-4 border-b border-slate-800 px-5 py-3 text-[11px] font-semibold uppercase tracking-[.13em] text-slate-500 md:grid"
          >
            <span>Territoire</span><span>ISO</span><span>Direction régionale</span
            ><span class="text-right">Douane</span><span class="text-right">Budget infra.</span>
          </div>
          @for (country of filteredCountries(); track country.id) {
            <article
              class="grid gap-4 border-b border-slate-800/80 px-5 py-4 last:border-b-0 md:grid-cols-[minmax(15rem,1.4fr)_6rem_minmax(12rem,1fr)_8rem_10rem] md:items-center"
            >
              <div class="flex items-center gap-3">
                <span
                  class="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-700 bg-slate-950 font-mono text-xs font-bold tracking-wider text-cyan-200"
                  >{{ country.codeIso }}</span
                >
                <div class="min-w-0">
                  <p class="truncate font-medium text-slate-100">{{ country.nomPays }}</p>
                  <p class="mt-1 text-xs text-slate-500">Zone commerciale</p>
                </div>
              </div>
              <span class="hidden font-mono text-sm text-slate-400 md:block">{{
                country.codeIso
              }}</span>
              <div class="text-sm text-slate-300">
                <span class="mr-2 text-[10px] uppercase tracking-wider text-slate-500 md:hidden"
                  >Responsable</span
                >{{ country.directeurZone }}
              </div>
              <div class="text-sm text-slate-300 md:text-right">
                <span class="mr-2 text-[10px] uppercase tracking-wider text-slate-500 md:hidden"
                  >Douane</span
                >{{ country.taxeDouanierePourcentage }}%
              </div>
              <div class="flex items-center justify-between gap-3 md:justify-end">
                <span class="text-sm tabular-nums text-slate-300">{{
                  formatNumber(country.budgetInfrastructure)
                }}</span>
                <div class="flex shrink-0 gap-2">
                  <a
                    [routerLink]="['/pays', country.id, 'entrepots']"
                    class="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                    >Sites</a
                  >
                  @if (canManage()) {
                    <a
                      [routerLink]="['/pays', country.id, 'modifier']"
                      class="rounded-lg px-2 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-950/50"
                      [attr.aria-label]="'Modifier ' + country.nomPays"
                      >Modifier</a
                    ><button
                      type="button"
                      class="rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:bg-rose-950/50 hover:text-rose-300"
                      (click)="remove(country)"
                      [attr.aria-label]="'Supprimer ' + country.nomPays"
                    >
                      Suppr.
                    </button>
                  }
                </div>
              </div>
            </article>
          }
        </div>
      }
      <p class="mt-4 text-xs text-slate-600">
        Les budgets sont affichés dans l’unité monétaire saisie par votre entreprise.
      </p>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .search {
        display: block;
        width: 100%;
        border: 1px solid #334155;
        border-radius: 0.75rem;
        background: #020617;
        padding: 0.75rem 0.875rem 0.75rem 2.35rem;
        color: #f1f5f9;
        outline: none;
      }
      .search:focus {
        border-color: #22d3ee;
        box-shadow: 0 0 0 3px rgb(34 211 238 / 0.12);
      }
      .search::placeholder {
        color: #64748b;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountriesPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly countryService = inject(CountryService);
  private readonly auth = inject(AuthService);
  readonly countries = signal<Country[]>([]);
  readonly query = signal('');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly success = signal('');
  readonly canManage = signal(this.auth.user()?.role === 'PDG');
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
