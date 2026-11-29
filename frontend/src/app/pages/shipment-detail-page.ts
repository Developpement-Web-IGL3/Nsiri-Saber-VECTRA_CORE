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
import { DatePipe, DecimalPipe } from '@angular/common';
import { finalize } from 'rxjs';
import { Shipment, ShipmentStatus } from '../core/shipments/shipment.models';
import { ShipmentService } from '../core/shipments/shipment.service';

@Component({
  selector: 'app-shipment-detail-page',
  imports: [RouterLink, DatePipe, DecimalPipe],
  template: `
    <main class="mx-auto max-w-4xl text-slate-100">
      <a routerLink="/expeditions" class="text-sm text-slate-400 hover:text-cyan-200"
        >← Expéditions</a
      >
      @if (loading()) {
        <p class="mt-6 py-12 text-center text-sm text-slate-400">Chargement de l’expédition…</p>
      } @else if (error() && !shipment()) {
        <p
          class="mt-6 rounded-xl border border-rose-900 bg-rose-950/50 p-4 text-sm text-rose-200"
          role="alert"
        >
          {{ error() }}
        </p>
      } @else if (shipment(); as item) {
        <header
          class="mt-5 flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-6"
        >
          <div>
            <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
              DÉTAIL DE L’EXPÉDITION
            </p>
            <h1 class="mt-2 font-mono text-3xl font-semibold">{{ item.referenceCargaison }}</h1>
            <p
              class="mt-3 inline-flex rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300"
            >
              {{ label(item.statut) }}
            </p>
          </div>
          <div class="flex gap-2">
            <a
              [routerLink]="['/expeditions', item.id, 'modifier']"
              class="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-200 hover:border-cyan-700"
              >Modifier</a
            ><button
              type="button"
              class="rounded-xl border border-rose-900/70 px-4 py-2.5 text-sm text-rose-300 hover:bg-rose-950/40"
              (click)="remove(item)"
            >
              Supprimer
            </button>
          </div>
        </header>
        @if (error()) {
          <p
            class="mt-4 rounded-xl border border-rose-900 bg-rose-950/50 p-4 text-sm text-rose-200"
            role="alert"
          >
            {{ error() }}
          </p>
        }
        <section class="mt-6 grid gap-4 md:grid-cols-2">
          <article class="panel">
            <p class="eyebrow">DÉPART</p>
            <h2 class="mt-3 text-xl font-semibold">{{ item.entrepotDepart.nomEntrepot }}</h2>
            <p class="mt-1 text-sm text-slate-400">
              {{ item.entrepotDepart.ville }} · {{ item.entrepotDepart.pays.nomPays }}
            </p>
            <a
              [routerLink]="['/entrepots', item.entrepotDepart.id]"
              class="mt-4 inline-block text-sm text-cyan-300 hover:text-cyan-200"
              >Voir le site →</a
            >
          </article>
          <article class="panel">
            <p class="eyebrow">ARRIVÉE · CAPACITÉ RÉSERVÉE</p>
            <h2 class="mt-3 text-xl font-semibold">{{ item.entrepotArrivee.nomEntrepot }}</h2>
            <p class="mt-1 text-sm text-slate-400">
              {{ item.entrepotArrivee.ville }} · {{ item.entrepotArrivee.pays.nomPays }}
            </p>
            <a
              [routerLink]="['/entrepots', item.entrepotArrivee.id]"
              class="mt-4 inline-block text-sm text-cyan-300 hover:text-cyan-200"
              >Voir le site →</a
            >
          </article>
          <article class="panel">
            <p class="eyebrow">MARCHANDISE</p>
            <p class="mt-3 text-2xl font-semibold tabular-nums">
              {{ item.valeurMarchandise | number: '1.2-2' }}
            </p>
            <p class="mt-1 text-sm text-slate-400">Valeur déclarée</p>
          </article>
          <article class="panel">
            <p class="eyebrow">VOLUME · DATE</p>
            <p class="mt-3 text-2xl font-semibold tabular-nums">
              {{ item.volumeUnites }}
              <span class="text-base font-normal text-slate-400">unités</span>
            </p>
            <p class="mt-1 text-sm text-slate-400">
              {{
                item.dateExpedition ? (item.dateExpedition | date: 'medium') : 'Date non définie'
              }}
            </p>
          </article>
        </section>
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
      .eyebrow {
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.16em;
        color: #94a3b8;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShipmentDetailPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(ShipmentService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly shipment = signal<Shipment | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.service
      .get(id)
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (item) => this.shipment.set(item),
        error: (error: Error) => this.error.set(error.message),
      });
  }
  label(status: ShipmentStatus) {
    return {
      EN_PREPARATION: 'En préparation',
      EN_TRANSIT: 'En transit',
      DEDOUANEMENT: 'Dédouanement',
      LIVRE: 'Livré',
    }[status];
  }
  remove(item: Shipment) {
    if (
      !window.confirm(
        `Supprimer l’expédition « ${item.referenceCargaison} » et libérer sa capacité réservée ?`,
      )
    )
      return;
    this.service
      .delete(item.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => void this.router.navigate(['/expeditions']),
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
