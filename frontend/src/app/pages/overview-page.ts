import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe, DecimalPipe } from '@angular/common';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { DashboardOverview } from '../core/dashboard/dashboard.models';
import { DashboardService } from '../core/dashboard/dashboard.service';
import { ShipmentStatus } from '../core/shipments/shipment.models';

@Component({
  selector: 'app-overview-page',
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    <main class="text-slate-100">
      <header class="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
            VECTRA · COCKPIT EXÉCUTIF
          </p>
          <h1 class="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Vue opérationnelle</h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Capacité des sites, expéditions actives et activité récente dans votre périmètre.
          </p>
        </div>
        <button
          type="button"
          class="min-h-11 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-cyan-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
          [disabled]="loading()"
          (click)="load()"
        >
          {{ loading() ? 'Actualisation…' : 'Actualiser' }}
        </button>
      </header>

      @if (error()) {
        <section
          class="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rose-900 bg-rose-950/50 p-4"
          role="alert"
        >
          <div>
            <h2 class="font-semibold text-rose-100">Le cockpit n’a pas pu être chargé</h2>
            <p class="mt-1 text-sm text-rose-200">{{ error() }}</p>
          </div>
          <button
            type="button"
            class="min-h-11 rounded-lg border border-rose-800 px-4 py-2 text-sm text-rose-100 hover:bg-rose-900/50"
            (click)="load()"
          >
            Réessayer
          </button>
        </section>
      }

      @if (loading() && !overview()) {
        <div
          class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          role="status"
          aria-label="Chargement du cockpit"
        >
          @for (item of [1, 2, 3, 4]; track item) {
            <div
              class="h-36 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
            ></div>
          }
        </div>
        <p class="mt-4 text-sm text-slate-400">Chargement des indicateurs…</p>
      } @else if (overview(); as data) {
        <section
          class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Indicateurs clés"
        >
          <article class="metric">
            <p class="eyebrow">EXPÉDITIONS ACTIVES</p>
            <p class="metric-value">{{ data.expeditions.nombreActif | number }}</p>
            <a routerLink="/expeditions" class="metric-link"
              >Ouvrir les expéditions <span aria-hidden="true">→</span></a
            >
          </article>
          <article class="metric">
            <p class="eyebrow">VALEUR DÉCLARÉE ACTIVE</p>
            <p class="metric-value">
              {{ data.expeditions.valeurDeclareeActive | number: '1.0-2' }}
            </p>
            <p class="metric-note">Montants saisis · devise non normalisée</p>
          </article>
          <article class="metric">
            <p class="eyebrow">SITES ACTIFS</p>
            <p class="metric-value">{{ data.sites.nombreActif | number }}</p>
            <a routerLink="/entrepots" class="metric-link"
              >Voir le réseau <span aria-hidden="true">→</span></a
            >
          </article>
          <article class="metric">
            <p class="eyebrow">DROITS DE DOUANE ESTIMÉS</p>
            <p class="metric-value">
              {{ data.expeditions.droitsDouaniersEstimes | number: '1.0-2' }}
            </p>
            <p class="metric-note">Estimation selon le taux du pays d’arrivée</p>
          </article>
        </section>

        <section class="mt-4 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
          <article class="panel">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="eyebrow">RÉSEAU · CAPACITÉ</p>
                <h2 class="mt-2 text-xl font-semibold">Occupation des entrepôts</h2>
              </div>
              <p class="font-mono text-2xl font-semibold text-cyan-200">
                {{ data.sites.tauxOccupationPourcentage | number: '1.0-1' }}%
              </p>
            </div>
            <div
              class="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-800"
              role="img"
              [attr.aria-label]="
                'Occupation pondérée : ' + data.sites.tauxOccupationPourcentage + ' pour cent'
              "
            >
              <div
                class="h-full rounded-full bg-cyan-400 transition-[width]"
                [style.width.%]="Math.min(100, data.sites.tauxOccupationPourcentage)"
              ></div>
            </div>
            <p class="mt-3 text-sm text-slate-400">
              {{ data.sites.capaciteOccupee | number }} unités occupées sur
              {{ data.sites.capaciteTotale | number }} disponibles
            </p>
            @if (data.sites.alertes.length) {
              <div class="mt-5 border-t border-slate-800 pt-4">
                <div class="mb-3 flex items-center justify-between">
                  <h3 class="font-medium">Sites au-dessus de 85 %</h3>
                  <span
                    class="rounded-full border border-amber-800/70 bg-amber-950/30 px-2.5 py-1 text-xs text-amber-200"
                    >{{ data.sites.alertes.length }} alerte(s)</span
                  >
                </div>
                <div class="space-y-2">
                  @for (site of data.sites.alertes; track site.id) {
                    <a
                      [routerLink]="['/entrepots', site.id]"
                      class="flex min-h-12 items-center justify-between gap-4 rounded-lg px-3 py-2 hover:bg-slate-800/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                      ><span class="min-w-0"
                        ><span class="block truncate text-sm font-medium">{{
                          site.nomEntrepot
                        }}</span
                        ><span class="text-xs text-slate-400"
                          >{{ site.ville }} · {{ site.pays.nomPays }}</span
                        ></span
                      ><span class="shrink-0 font-mono text-sm text-amber-200"
                        >{{ site.tauxOccupationPourcentage | number: '1.0-1' }}%</span
                      ></a
                    >
                  }
                </div>
              </div>
            } @else {
              <p class="mt-5 border-t border-slate-800 pt-4 text-sm text-slate-400">
                Aucun site ne dépasse le seuil strict de 85 %.
              </p>
            }
          </article>

          <article class="panel">
            <p class="eyebrow">FLUX · STATUT</p>
            <h2 class="mt-2 text-xl font-semibold">Expéditions par statut</h2>
            <div class="mt-5 space-y-4">
              @for (row of data.expeditions.repartitionStatuts; track row.statut) {
                <div>
                  <div class="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span>{{ label(row.statut) }}</span><span
                      class="font-mono tabular-nums text-slate-300"
                      >{{ row.nombre | number }}</span
                    >
                  </div>
                  <div class="h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      class="h-full rounded-full bg-cyan-500"
                      [style.width.%]="barPercent(row.nombre)"
                    ></div>
                  </div>
                </div>
              }
            </div>
            @if (!data.expeditions.nombreActif) {
              <p class="mt-4 text-sm text-slate-500">Aucune expédition active pour le moment.</p>
            }
          </article>
        </section>

        <section class="mt-4 grid gap-4 lg:grid-cols-2">
          <article class="panel">
            <p class="eyebrow">DESTINATIONS · ACTIVITÉ</p>
            <h2 class="mt-2 text-xl font-semibold">Répartition par pays d’arrivée</h2>
            @if (data.expeditions.repartitionPaysArrivee.length) {
              <div class="mt-4 divide-y divide-slate-800">
                @for (country of data.expeditions.repartitionPaysArrivee; track country.id) {
                  <div class="flex items-center justify-between gap-4 py-3">
                    <div class="flex min-w-0 items-center gap-3">
                      <span
                        class="grid size-9 shrink-0 place-items-center rounded-lg border border-slate-700 bg-slate-950 font-mono text-[10px] font-bold text-cyan-200"
                        >{{ country.codeIso }}</span
                      >
                      <div class="min-w-0">
                        <p class="truncate text-sm font-medium">{{ country.nomPays }}</p>
                        <p class="text-xs text-slate-500">
                          {{ country.nombreExpeditions }} expédition(s)
                        </p>
                      </div>
                    </div>
                    <p class="shrink-0 text-right font-mono text-sm tabular-nums">
                      {{ country.valeurDeclaree | number: '1.0-2'
                      }}<span class="block text-[11px] font-sans text-slate-500"
                        >{{ country.droitsEstimes | number: '1.0-2' }} estimés</span
                      >
                    </p>
                  </div>
                }
              </div>
            } @else {
              <p
                class="mt-5 rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400"
              >
                Les destinations actives apparaîtront ici.
              </p>
            }
          </article>

          <article class="panel">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="eyebrow">JOURNAL · MODIFICATIONS</p>
                <h2 class="mt-2 text-xl font-semibold">Expéditions récentes</h2>
              </div>
              <a
                routerLink="/expeditions"
                class="min-h-10 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 hover:border-cyan-700"
                >Tout voir</a
              >
            </div>
            @if (data.expeditions.recentes.length) {
              <div class="mt-4 divide-y divide-slate-800">
                @for (shipment of data.expeditions.recentes; track shipment.id) {
                  <a
                    [routerLink]="['/expeditions', shipment.id]"
                    class="block min-h-14 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                    ><div class="flex items-center justify-between gap-3">
                      <span class="truncate font-mono text-sm font-medium text-cyan-200">{{
                        shipment.referenceCargaison
                      }}</span><span class="shrink-0 text-xs text-slate-400">{{
                        label(shipment.statut)
                      }}</span>
                    </div>
                    <div
                      class="mt-1 flex items-center justify-between gap-3 text-xs text-slate-500"
                    >
                      <span class="truncate"
                        >{{ shipment.entrepotDepart.nomEntrepot }} →
                        {{ shipment.entrepotArrivee.nomEntrepot }}</span
                      ><time [dateTime]="shipment.updatedAt" class="shrink-0">{{
                        shipment.updatedAt | date: 'short'
                      }}</time>
                    </div></a
                  >
                }
              </div>
            } @else {
              <p
                class="mt-5 rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400"
              >
                Aucune activité à afficher.
              </p>
            }
          </article>
        </section>
        <p class="mt-5 text-right text-xs text-slate-500">
          Données actualisées le {{ data.generatedAt | date: 'medium' }} · Les droits affichés sont
          indicatifs.
        </p>
      }
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .panel {
        border: 1px solid #1e293b;
        border-radius: 1rem;
        background: rgb(15 23 42 / 0.55);
        padding: 1.25rem;
      }
      .metric {
        min-height: 9rem;
        border: 1px solid #1e293b;
        border-radius: 1rem;
        background: rgb(15 23 42 / 0.55);
        padding: 1.25rem;
      }
      .eyebrow {
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.15em;
        color: #94a3b8;
      }
      .metric-value {
        margin-top: 0.85rem;
        font-size: 2rem;
        line-height: 1.1;
        font-weight: 650;
        font-variant-numeric: tabular-nums;
      }
      .metric-link {
        display: inline-block;
        margin-top: 1rem;
        color: #67e8f9;
        font-size: 0.8rem;
      }
      .metric-link:hover {
        color: #a5f3fc;
      }
      .metric-note {
        margin-top: 0.8rem;
        color: #94a3b8;
        font-size: 0.75rem;
        line-height: 1.4;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(DashboardService);
  readonly overview = signal<DashboardOverview | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly maxStatusCount = computed(() =>
    Math.max(
      0,
      ...(this.overview()?.expeditions.repartitionStatuts.map((row) => row.nombre) ?? []),
    ),
  );
  readonly Math = Math;

  ngOnInit() {
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set('');
    this.service
      .overview()
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.overview.set(data),
        error: (error: Error) => this.error.set(error.message),
      });
  }
  barPercent(value: number) {
    const max = this.maxStatusCount();
    return max ? Math.round((value / max) * 100) : 0;
  }
  label(status: ShipmentStatus) {
    return {
      EN_PREPARATION: 'En préparation',
      EN_TRANSIT: 'En transit',
      DEDOUANEMENT: 'Dédouanement',
      LIVRE: 'Livré',
    }[status];
  }
}
