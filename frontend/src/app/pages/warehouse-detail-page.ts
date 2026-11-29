import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { Warehouse, WarehouseAssignments } from '../core/warehouses/warehouse.models';
import { WarehouseService } from '../core/warehouses/warehouse.service';

@Component({
  selector: 'app-warehouse-detail-page',
  imports: [RouterLink],
  template: `
    <main class="mx-auto max-w-5xl text-slate-100">
      <a
        [routerLink]="['/pays', warehouse()?.paysId, 'entrepots']"
        class="text-sm text-slate-400 hover:text-cyan-200"
        >← {{ warehouse()?.pays?.nomPays ?? 'Entrepôts' }}</a
      >
      @if (loading()) {
        <div
          class="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-14 text-center text-sm text-slate-400"
        >
          Chargement du site…
        </div>
      } @else if (error() && !warehouse()) {
        <div
          class="mt-6 rounded-xl border border-rose-900 bg-rose-950/50 px-4 py-3 text-sm text-rose-200"
          role="alert"
        >
          {{ error() }}
        </div>
      } @else if (warehouse(); as site) {
        <header
          class="mt-5 flex flex-wrap items-start justify-between gap-5 border-b border-slate-800 pb-6"
        >
          <div class="flex items-start gap-4">
            <span
              class="grid size-14 shrink-0 place-items-center rounded-2xl border border-cyan-900 bg-cyan-950/40 font-mono text-xs font-bold tracking-wider text-cyan-200"
              >{{ site.pays.codeIso }}</span
            >
            <div>
              <p class="text-xs font-semibold uppercase tracking-[.18em] text-cyan-300">
                SITE · {{ site.pays.nomPays }}
              </p>
              <h1 class="mt-2 text-3xl font-semibold tracking-tight">{{ site.nomEntrepot }}</h1>
              <p class="mt-2 text-slate-400">{{ site.ville }}</p>
            </div>
          </div>
          @if (canManage()) {
            <div class="flex gap-2">
              <a
                [routerLink]="['/pays', site.paysId, 'entrepots', site.id, 'modifier']"
                class="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:border-cyan-700"
                >Modifier</a
              ><button
                type="button"
                class="rounded-xl border border-rose-900/70 px-4 py-2 text-sm font-medium text-rose-300 hover:bg-rose-950/40"
                (click)="archive(site)"
              >
                Archiver
              </button>
            </div>
          }
        </header>

        @if (notice()) {
          <div
            class="mt-5 rounded-xl border border-emerald-900 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200"
            role="status"
          >
            {{ notice() }}
          </div>
        }
        @if (error() && warehouse()) {
          <div
            class="mt-5 rounded-xl border border-rose-900 bg-rose-950/50 px-4 py-3 text-sm text-rose-200"
            role="alert"
          >
            {{ error() }}
          </div>
        }

        <section class="mt-6 grid gap-4 md:grid-cols-3">
          <article class="panel">
            <p class="text-xs font-semibold uppercase tracking-[.14em] text-slate-500">
              Capacité occupée
            </p>
            <p class="mt-3 text-3xl font-semibold tabular-nums">
              {{ site.capaciteActuelle }}
              <span class="text-base font-normal text-slate-500">/ {{ site.capaciteTotale }}</span>
            </p>
            <div class="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div
                class="h-full rounded-full bg-cyan-500"
                [style.width.%]="capacityPercent(site)"
              ></div>
            </div>
            <p class="mt-2 text-xs text-slate-500">
              {{ capacityPercent(site) }}% du total configuré
            </p>
          </article>
          <article class="panel">
            <p class="text-xs font-semibold uppercase tracking-[.14em] text-slate-500">
              Responsable du site
            </p>
            <p class="mt-3 text-lg font-medium">{{ site.responsableSite }}</p>
            <p class="mt-1 text-sm text-slate-500">{{ site.ville }}, {{ site.pays.nomPays }}</p>
          </article>
          <article class="panel">
            <p class="text-xs font-semibold uppercase tracking-[.14em] text-slate-500">
              Référence géographique
            </p>
            <p class="mt-3 font-mono text-lg font-medium tracking-wider">{{ site.pays.codeIso }}</p>
            <p class="mt-1 text-sm text-slate-500">{{ site.pays.nomPays }}</p>
          </article>
        </section>
        <section class="panel mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[.14em] text-cyan-300">
              MOUVEMENTS DU SITE
            </p>
            <h2 class="mt-2 text-lg font-semibold">Expéditions entrantes et sortantes</h2>
            <p class="mt-1 text-sm text-slate-400">
              Consultez les cargaisons associées à cet entrepôt.
            </p>
          </div>
          <a
            [routerLink]="['/entrepots', site.id, 'expeditions']"
            class="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-cyan-700"
            >Voir les mouvements</a
          >
        </section>

        @if (canManage()) {
          <section class="panel mt-6">
            <div class="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p class="text-xs font-semibold uppercase tracking-[.14em] text-cyan-300">
                  PÉRIMÈTRE D’ÉQUIPE
                </p>
                <h2 class="mt-2 text-xl font-semibold">Chefs d’équipe affectés</h2>
                <p class="mt-1 max-w-2xl text-sm leading-6 text-slate-400">
                  Un chef affecté voit uniquement ses sites. Un chef sans affectation voit tous les
                  sites de l’entreprise.
                </p>
              </div>
              <span class="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-400"
                >{{ selectedIds().length }} affectation(s)</span
              >
            </div>
            @if (assignmentLoading()) {
              <p class="py-8 text-center text-sm text-slate-400">Chargement des chefs d’équipe…</p>
            } @else if (!assignments()?.candidates?.length) {
              <p
                class="mt-5 rounded-xl border border-dashed border-slate-700 px-4 py-7 text-center text-sm text-slate-400"
              >
                Aucun chef d’équipe actif dans votre entreprise.
              </p>
            } @else {
              <div class="mt-5 divide-y divide-slate-800 rounded-xl border border-slate-800">
                @for (candidate of assignments()!.candidates; track candidate.id) {
                  <label
                    class="flex cursor-pointer items-center gap-3 px-4 py-3.5 hover:bg-slate-950/40"
                    ><input
                      type="checkbox"
                      class="size-4 accent-cyan-500"
                      [checked]="selectedIds().includes(candidate.id)"
                      (change)="toggle(candidate.id, $any($event.target).checked)"
                    /><span class="min-w-0"
                      ><span class="block text-sm font-medium">{{ candidate.nomComplet }}</span
                      ><span class="mt-0.5 block truncate text-xs text-slate-500">{{
                        candidate.email
                      }}</span></span
                    ></label
                  >
                }
              </div>
              <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p class="text-xs text-slate-500">
                  Les changements s’appliquent immédiatement après enregistrement.
                </p>
                <button
                  type="button"
                  class="rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-600 disabled:opacity-50"
                  [disabled]="savingAssignments() || !assignmentsChanged()"
                  (click)="saveAssignments()"
                >
                  {{ savingAssignments() ? 'Enregistrement…' : 'Enregistrer les affectations' }}
                </button>
              </div>
            }
          </section>
        }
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
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WarehouseDetailPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(WarehouseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  readonly warehouse = signal<Warehouse | null>(null);
  readonly assignments = signal<WarehouseAssignments | null>(null);
  readonly selectedIds = signal<number[]>([]);
  readonly loading = signal(true);
  readonly assignmentLoading = signal(false);
  readonly savingAssignments = signal(false);
  readonly canManage = signal(this.auth.user()?.role === 'PDG');
  readonly error = signal('');
  readonly notice = signal('');
  private savedIds: number[] = [];

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('warehouseId'));
    this.service
      .get(id)
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (warehouse) => {
          this.warehouse.set(warehouse);
          if (this.canManage()) this.loadAssignments(id);
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  private loadAssignments(id: number): void {
    this.assignmentLoading.set(true);
    this.service
      .assignments(id)
      .pipe(finalize(() => this.assignmentLoading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.assignments.set(result);
          this.selectedIds.set(result.userIds);
          this.savedIds = [...result.userIds];
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  toggle(id: number, checked: boolean): void {
    this.selectedIds.update((ids) =>
      checked ? [...new Set([...ids, id])] : ids.filter((entry) => entry !== id),
    );
  }

  assignmentsChanged(): boolean {
    const current = [...this.selectedIds()].sort((a, b) => a - b);
    const saved = [...this.savedIds].sort((a, b) => a - b);
    return current.length !== saved.length || current.some((id, index) => id !== saved[index]);
  }

  saveAssignments(): void {
    const warehouse = this.warehouse();
    if (!warehouse) return;
    this.error.set('');
    this.notice.set('');
    this.savingAssignments.set(true);
    this.service
      .setAssignments(warehouse.id, this.selectedIds())
      .pipe(finalize(() => this.savingAssignments.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.savedIds = [...result.userIds];
          this.selectedIds.set(result.userIds);
          this.notice.set('Les affectations ont été mises à jour.');
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  capacityPercent(warehouse: Warehouse): number {
    return Math.min(100, Math.round((warehouse.capaciteActuelle / warehouse.capaciteTotale) * 100));
  }

  archive(warehouse: Warehouse): void {
    if (!window.confirm(`Archiver « ${warehouse.nomEntrepot} » ?`)) return;
    this.service
      .archive(warehouse.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => void this.router.navigate(['/pays', warehouse.paysId, 'entrepots']),
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
