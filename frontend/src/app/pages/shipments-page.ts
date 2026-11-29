import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { finalize } from 'rxjs';
import { ShipmentService } from '../core/shipments/shipment.service';
import { Shipment, ShipmentStatus } from '../core/shipments/shipment.models';

@Component({
  selector: 'app-shipments-page',
  imports: [RouterLink, DatePipe],
  template: `
    <main class="text-slate-100">
      @if (warehouseId()) {
        <a
          [routerLink]="['/entrepots', warehouseId()]"
          class="text-sm text-slate-400 hover:text-cyan-200"
          >← Retour au site</a
        >
      }
      <header
        class="mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6"
      >
        <div>
          <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
            OPÉRATIONS · TRANSPORT
          </p>
          <h1 class="mt-2 text-3xl font-semibold tracking-tight">
            {{ warehouseId() ? 'Mouvements du site' : 'Expéditions' }}
          </h1>
          <p class="mt-2 text-sm text-slate-400">
            Suivez les cargaisons et les réservations de capacité à destination.
          </p>
        </div>
        <a
          routerLink="/expeditions/nouveau"
          class="rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
          >Nouvelle expédition</a
        >
      </header>
      <section class="mt-6 grid gap-4 sm:grid-cols-[minmax(220px,1fr)_220px_auto] sm:items-end">
        <label class="text-sm font-medium text-slate-300"
          >Rechercher<input
            class="field"
            type="search"
            [value]="search()"
            (input)="search.set($any($event.target).value); load()"
            placeholder="Référence, site ou ville"
        /></label>
        <label class="text-sm font-medium text-slate-300"
          >Statut<select
            class="field"
            [value]="status()"
            (change)="status.set($any($event.target).value); load()"
          >
            <option value="">Tous les statuts</option>
            @for (item of statuses; track item) {
              <option [value]="item">{{ label(item) }}</option>
            }
          </select></label
        >
        @if (warehouseId()) {
          <label class="text-sm font-medium text-slate-300"
            >Mouvement<select
              class="field"
              [value]="direction()"
              (change)="direction.set($any($event.target).value); load()"
            >
              <option value="all">Tous</option>
              <option value="incoming">Entrants</option>
              <option value="outgoing">Sortants</option>
            </select></label
          >
        }
      </section>
      @if (error()) {
        <p
          class="mt-5 rounded-xl border border-rose-900 bg-rose-950/50 px-4 py-3 text-sm text-rose-200"
          role="alert"
        >
          {{ error() }}
        </p>
      }
      @if (loading()) {
        <p
          class="mt-8 rounded-2xl border border-slate-800 bg-slate-900/40 p-12 text-center text-sm text-slate-400"
          role="status"
        >
          Chargement des expéditions…
        </p>
      } @else if (!shipments().length) {
        <section
          class="mt-8 rounded-2xl border border-dashed border-slate-700 bg-slate-900/30 px-6 py-14 text-center"
        >
          <p class="font-mono text-xs tracking-widest text-cyan-300">AUCUN RÉSULTAT</p>
          <h2 class="mt-3 text-lg font-semibold">Aucune expédition à afficher</h2>
          <p class="mt-2 text-sm text-slate-400">
            Essayez une autre recherche ou créez une expédition.
          </p>
        </section>
      } @else {
        <section class="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40">
          <div class="divide-y divide-slate-800">
            @for (item of shipments(); track item.id) {
              <a
                [routerLink]="['/expeditions', item.id]"
                class="grid gap-3 px-5 py-4 transition hover:bg-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-cyan-300 md:grid-cols-[1fr_1.5fr_auto_auto] md:items-center"
              >
                <div class="min-w-0">
                  <p class="truncate font-mono text-sm font-semibold text-cyan-200">
                    {{ item.referenceCargaison }}
                  </p>
                  <p class="mt-1 text-xs text-slate-500">
                    {{
                      item.dateExpedition
                        ? (item.dateExpedition | date: 'mediumDate')
                        : 'Date non définie'
                    }}
                  </p>
                </div>
                <p class="text-sm text-slate-300">
                  {{ item.entrepotDepart.nomEntrepot }} <span class="text-slate-600">→</span>
                  {{ item.entrepotArrivee.nomEntrepot
                  }}<span class="block text-xs text-slate-500"
                    >{{ item.entrepotDepart.ville }} → {{ item.entrepotArrivee.ville }}</span
                  >
                </p>
                <span
                  class="w-fit rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300"
                  >{{ label(item.statut) }}</span><span class="text-sm tabular-nums text-slate-400"
                  >{{ item.volumeUnites }} unités</span
                >
              </a>
            }
          </div>
        </section>
      }
      <p class="mt-4 text-right text-xs text-slate-500">{{ shipments().length }} expédition(s)</p>
    </main>
  `,
  styles: [
    `
      .field {
        display: block;
        width: 100%;
        margin-top: 0.5rem;
        border: 1px solid #334155;
        border-radius: 0.75rem;
        background: #020617;
        padding: 0.75rem 0.85rem;
        color: #f1f5f9;
        outline: none;
      }
      .field:focus {
        border-color: #22d3ee;
        box-shadow: 0 0 0 3px rgb(34 211 238 / 0.12);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShipmentsPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(ShipmentService);
  private readonly route = inject(ActivatedRoute);
  readonly statuses: ShipmentStatus[] = ['EN_PREPARATION', 'EN_TRANSIT', 'DEDOUANEMENT', 'LIVRE'];
  readonly warehouseId = signal<number | null>(null);
  readonly shipments = signal<Shipment[]>([]);
  readonly search = signal('');
  readonly status = signal<ShipmentStatus | ''>('');
  readonly direction = signal<'all' | 'incoming' | 'outgoing'>('all');
  readonly loading = signal(true);
  readonly error = signal('');
  private timer?: ReturnType<typeof setTimeout>;
  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.timer));
  }
  ngOnInit() {
    const raw = this.route.snapshot.paramMap.get('warehouseId');
    this.warehouseId.set(raw ? Number(raw) : null);
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set('');
    clearTimeout(this.timer);
    this.timer = setTimeout(
      () => {
        this.service
          .list({
            warehouseId: this.warehouseId() ?? undefined,
            direction: this.warehouseId() ? this.direction() : undefined,
            statut: this.status() || undefined,
            search: this.search().trim() || undefined,
          })
          .pipe(finalize(() => this.loading.set(false)))
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (items) => this.shipments.set(items),
            error: (error: Error) => this.error.set(error.message),
          });
      },
      this.search() ? 250 : 0,
    );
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
