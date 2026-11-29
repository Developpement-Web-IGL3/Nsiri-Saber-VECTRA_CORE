import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { DirtyFormPage } from '../core/auth/unsaved-changes.guard';
import { WarehouseService } from '../core/warehouses/warehouse.service';
import { Warehouse } from '../core/warehouses/warehouse.models';
import { ShipmentInput, ShipmentStatus } from '../core/shipments/shipment.models';
import { ShipmentService } from '../core/shipments/shipment.service';

@Component({
  selector: 'app-shipment-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="mx-auto max-w-3xl text-slate-100">
      <a routerLink="/expeditions" class="text-sm text-slate-400 hover:text-cyan-200"
        >← Expéditions</a
      >
      <header class="mt-5 border-b border-slate-800 pb-6">
        <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
          OPÉRATIONS · CARGAISON
        </p>
        <h1 class="mt-2 text-3xl font-semibold">
          {{ editing() ? 'Modifier l’expédition' : 'Nouvelle expédition' }}
        </h1>
        <p class="mt-2 text-sm text-slate-400">
          La capacité du site d’arrivée est réservée à l’enregistrement.
        </p>
      </header>
      @if (loading()) {
        <p class="py-12 text-center text-sm text-slate-400">Chargement…</p>
      } @else {
        @if (error()) {
          <p
            class="mt-5 rounded-xl border border-rose-900 bg-rose-950/50 px-4 py-3 text-sm text-rose-200"
            role="alert"
          >
            {{ error() }}
          </p>
        }
        <form
          class="mt-6 grid gap-5 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 sm:grid-cols-2"
          [formGroup]="form"
          (ngSubmit)="save()"
        >
          <label class="field-label sm:col-span-2"
            >Référence<input
              class="field"
              formControlName="referenceCargaison"
              maxlength="80"
              autocomplete="off"
            /><small>3 à 80 caractères, unique dans l’entreprise.</small></label
          >
          <label class="field-label"
            >Site de départ<select class="field" formControlName="entrepotDepartId">
              <option [ngValue]="0">Choisir un site</option>
              @for (site of warehouses(); track site.id) {
                <option [ngValue]="site.id">{{ site.nomEntrepot }} · {{ site.ville }}</option>
              }
            </select></label
          >
          <label class="field-label"
            >Site d’arrivée<select class="field" formControlName="entrepotArriveeId">
              <option [ngValue]="0">Choisir un site</option>
              @for (site of warehouses(); track site.id) {
                <option [ngValue]="site.id">{{ site.nomEntrepot }} · {{ site.ville }}</option>
              }
            </select></label
          >
          <label class="field-label"
            >Valeur de la marchandise<input
              class="field"
              type="number"
              min="0.01"
              step="0.01"
              formControlName="valeurMarchandise"
          /></label>
          <label class="field-label"
            >Volume (unités)<input
              class="field"
              type="number"
              min="1"
              step="1"
              formControlName="volumeUnites"
          /></label>
          <label class="field-label"
            >Statut<select class="field" formControlName="statut">
              <option value="EN_PREPARATION">En préparation</option>
              <option value="EN_TRANSIT">En transit</option>
              <option value="DEDOUANEMENT">Dédouanement</option>
              <option value="LIVRE">Livré</option>
            </select></label
          >
          <label class="field-label"
            >Date d’expédition<input
              class="field"
              type="datetime-local"
              formControlName="dateExpedition"
            /><small>Facultatif.</small></label
          >
          @if (routeInvalid()) {
            <p class="text-sm text-rose-300 sm:col-span-2" role="alert">
              Les sites de départ et d’arrivée doivent être différents.
            </p>
          }
          <div class="flex justify-end gap-3 border-t border-slate-800 pt-5 sm:col-span-2">
            <a
              routerLink="/expeditions"
              class="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:border-slate-500"
              >Annuler</a
            ><button
              class="rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-600 disabled:opacity-50"
              [disabled]="saving()"
            >
              {{ saving() ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>
        </form>
      }
    </main>
  `,
  styles: [
    `
      .field-label {
        display: block;
        font-size: 0.875rem;
        font-weight: 500;
        color: #cbd5e1;
      }
      .field {
        display: block;
        width: 100%;
        margin-top: 0.5rem;
        border: 1px solid #dfe4ea;
        border-radius: 0.75rem;
        background: #ffffff;
        padding: 0.75rem 0.85rem;
        color: #26354b;
        outline: none;
      }
      .field:focus {
        border-color: #7483dc;
        box-shadow: 0 0 0 3px rgb(83 102 214 / 0.12);
      }
      small {
        display: block;
        margin-top: 0.35rem;
        color: #68758d;
        font-size: 0.75rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShipmentFormPage implements OnInit, DirtyFormPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly warehousesService = inject(WarehouseService);
  private readonly service = inject(ShipmentService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly warehouses = signal<Warehouse[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly editing = signal(false);
  readonly error = signal('');
  private shipmentId: number | null = null;
  readonly form = this.fb.nonNullable.group({
    referenceCargaison: [
      '',
      [Validators.required, Validators.minLength(3), Validators.maxLength(80)],
    ],
    entrepotDepartId: [0, [Validators.required, Validators.min(1)]],
    entrepotArriveeId: [0, [Validators.required, Validators.min(1)]],
    valeurMarchandise: [0, [Validators.required, Validators.min(Number.EPSILON)]],
    volumeUnites: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    statut: ['EN_PREPARATION' as ShipmentStatus, Validators.required],
    dateExpedition: [''],
  });
  ngOnInit() {
    const rawId = this.route.snapshot.paramMap.get('id');
    this.shipmentId = rawId ? Number(rawId) : null;
    this.editing.set(!!this.shipmentId);
    forkJoin({
      warehouses: this.warehousesService.list(),
      shipment: this.shipmentId ? this.service.get(this.shipmentId) : of(null),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ warehouses, shipment }) => {
          this.warehouses.set(warehouses);
          if (shipment)
            this.form.patchValue({
              ...shipment,
              dateExpedition: shipment.dateExpedition ? shipment.dateExpedition.slice(0, 16) : '',
            });
          this.form.markAsPristine();
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }
  routeInvalid() {
    const values = this.form.getRawValue();
    return values.entrepotDepartId > 0 && values.entrepotDepartId === values.entrepotArriveeId;
  }
  canLeave() {
    return (
      !this.form.dirty ||
      window.confirm('Vos modifications ne sont pas enregistrées. Quitter cette page ?')
    );
  }
  save() {
    this.error.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid || this.routeInvalid()) {
      this.error.set('Vérifiez les champs et les sites sélectionnés.');
      return;
    }
    const raw = this.form.getRawValue();
    const input: ShipmentInput = {
      referenceCargaison: raw.referenceCargaison.trim(),
      entrepotDepartId: Number(raw.entrepotDepartId),
      entrepotArriveeId: Number(raw.entrepotArriveeId),
      valeurMarchandise: Number(raw.valeurMarchandise),
      volumeUnites: Number(raw.volumeUnites),
      statut: raw.statut,
      ...(raw.dateExpedition ? { dateExpedition: new Date(raw.dateExpedition).toISOString() } : {}),
    };
    this.saving.set(true);
    const request = this.shipmentId
      ? this.service.update(this.shipmentId, input)
      : this.service.create(input);
    request
      .pipe(finalize(() => this.saving.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (shipment) => {
          this.form.markAsPristine();
          void this.router.navigate(['/expeditions', shipment.id]);
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
