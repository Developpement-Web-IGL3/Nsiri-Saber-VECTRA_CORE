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
import { Country } from '../core/countries/country.models';
import { CountryService } from '../core/countries/country.service';
import { WarehouseInput } from '../core/warehouses/warehouse.models';
import { WarehouseService } from '../core/warehouses/warehouse.service';

@Component({
  selector: 'app-warehouse-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="mx-auto max-w-3xl text-slate-100">
      <a
        [routerLink]="['/pays', countryId(), 'entrepots']"
        class="text-sm text-slate-400 hover:text-cyan-200"
        >← {{ country()?.nomPays ?? 'Entrepôts' }}</a
      >
      <header class="mt-6 border-b border-slate-800 pb-6">
        <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
          CONFIGURATION · SITE
        </p>
        <h1 class="mt-2 text-3xl font-semibold">
          {{ editing() ? 'Modifier un entrepôt' : 'Ajouter un entrepôt' }}
        </h1>
        <p class="mt-2 text-sm text-slate-400">Identité du site, capacité et responsable local.</p>
      </header>
      @if (loading()) {
        <div
          class="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-12 text-center text-sm text-slate-400"
        >
          Chargement du site…
        </div>
      } @else {
        @if (error()) {
          <div
            class="mt-5 rounded-xl border border-rose-900 bg-rose-950/50 px-4 py-3 text-sm text-rose-200"
            role="alert"
          >
            {{ error() }}
          </div>
        }
        <form [formGroup]="form" (ngSubmit)="save()" class="mt-6 space-y-5" novalidate>
          <section class="panel">
            <div class="mb-5">
              <h2 class="font-semibold">Informations du site</h2>
              <p class="mt-1 text-xs text-slate-500">
                Le pays et le nom identifient le périmètre logistique.
              </p>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block text-sm font-medium text-slate-300 sm:col-span-2"
                >Pays<select formControlName="paysId" class="field">
                  <option [ngValue]="0">Choisir un pays</option>
                  @for (country of countryOptions(); track country.id) {
                    <option [ngValue]="country.id">
                      {{ country.nomPays }} · {{ country.codeIso }}
                    </option>
                  }
                </select></label
              >
              <label class="block text-sm font-medium text-slate-300"
                >Nom de l’entrepôt<input
                  formControlName="nomEntrepot"
                  class="field"
                  placeholder="Plateforme Nord"
                  maxlength="140"
              /></label>
              <label class="block text-sm font-medium text-slate-300"
                >Ville<input
                  formControlName="ville"
                  class="field"
                  placeholder="Tunis"
                  maxlength="100"
              /></label>
              <label class="block text-sm font-medium text-slate-300 sm:col-span-2"
                >Responsable du site<input
                  formControlName="responsableSite"
                  class="field"
                  placeholder="Nom du responsable"
                  maxlength="120"
              /></label>
            </div>
          </section>
          <section class="panel">
            <div class="mb-5">
              <h2 class="font-semibold">Capacité</h2>
              <p class="mt-1 text-xs text-slate-500">
                La capacité occupée doit rester inférieure ou égale au total.
              </p>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block text-sm font-medium text-slate-300"
                >Capacité actuelle<input
                  formControlName="capaciteActuelle"
                  class="field"
                  type="number"
                  min="0"
                  step="1" /></label
              ><label class="block text-sm font-medium text-slate-300"
                >Capacité totale<input
                  formControlName="capaciteTotale"
                  class="field"
                  type="number"
                  min="1"
                  step="1"
              /></label>
            </div>
            @if (capacityInvalid()) {
              <p class="mt-3 text-sm text-rose-300" role="alert">
                La capacité actuelle dépasse la capacité totale.
              </p>
            }
          </section>
          <footer class="flex justify-end gap-3 border-t border-slate-800 pt-5">
            <a
              [routerLink]="['/pays', countryId(), 'entrepots']"
              class="rounded-xl px-4 py-2.5 text-sm text-slate-400 hover:text-white"
              >Annuler</a
            ><button
              class="primary"
              type="submit"
              [disabled]="saving() || countryOptions().length === 0"
            >
              {{
                saving()
                  ? 'Enregistrement…'
                  : editing()
                    ? 'Enregistrer les changements'
                    : 'Créer l’entrepôt'
              }}
            </button>
          </footer>
        </form>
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
      .field {
        display: block;
        width: 100%;
        margin-top: 0.5rem;
        border: 1px solid #334155;
        border-radius: 0.7rem;
        background: #020617;
        padding: 0.75rem 0.85rem;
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
      .primary {
        border-radius: 0.75rem;
        background: #0e7490;
        padding: 0.78rem 1.1rem;
        color: white;
        font-size: 0.875rem;
        font-weight: 600;
      }
      .primary:hover:not(:disabled) {
        background: #0891b2;
      }
      .primary:disabled {
        cursor: not-allowed;
        opacity: 0.55;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WarehouseFormPage implements OnInit, DirtyFormPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly countries = inject(CountryService);
  private readonly warehouses = inject(WarehouseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly countryId = signal(0);
  readonly country = signal<Country | null>(null);
  readonly countryOptions = signal<Country[]>([]);
  readonly editing = signal(false);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  private warehouseId: number | null = null;
  readonly form = this.fb.nonNullable.group({
    paysId: [0, [Validators.required, Validators.min(1)]],
    ville: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    nomEntrepot: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(140)]],
    capaciteActuelle: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    capaciteTotale: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    responsableSite: [
      '',
      [Validators.required, Validators.minLength(2), Validators.maxLength(120)],
    ],
  });

  ngOnInit(): void {
    const paysId = Number(this.route.snapshot.paramMap.get('paysId'));
    const rawWarehouseId = this.route.snapshot.paramMap.get('warehouseId');
    this.countryId.set(paysId);
    this.form.controls.paysId.setValue(paysId);
    if (rawWarehouseId) {
      this.warehouseId = Number(rawWarehouseId);
      this.editing.set(true);
    }
    this.loading.set(true);
    const warehouseRequest = this.warehouseId ? this.warehouses.get(this.warehouseId) : of(null);
    forkJoin({
      country: this.countries.get(paysId),
      countryOptions: this.countries.list(),
      warehouse: warehouseRequest,
    })
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.country.set(result.country);
          this.countryOptions.set(result.countryOptions);
          if (result.warehouse) {
            const warehouse = result.warehouse;
            this.form.patchValue({
              paysId: warehouse.paysId,
              ville: warehouse.ville,
              nomEntrepot: warehouse.nomEntrepot,
              capaciteActuelle: warehouse.capaciteActuelle,
              capaciteTotale: warehouse.capaciteTotale,
              responsableSite: warehouse.responsableSite,
            });
            this.countryId.set(warehouse.paysId);
            this.country.set(
              result.countryOptions.find((country) => country.id === warehouse.paysId) ??
                result.country,
            );
            this.form.markAsPristine();
          }
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  capacityInvalid(): boolean {
    return this.form.controls.capaciteActuelle.value > this.form.controls.capaciteTotale.value;
  }
  canLeave(): boolean {
    return (
      !this.form.dirty ||
      window.confirm('Vos modifications ne sont pas enregistrées. Quitter cette page ?')
    );
  }

  save(): void {
    this.error.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid || this.capacityInvalid()) {
      this.error.set('Vérifiez les champs et les limites de capacité.');
      return;
    }
    const raw = this.form.getRawValue();
    const payload: WarehouseInput = {
      ...raw,
      paysId: Number(raw.paysId),
      capaciteActuelle: Number(raw.capaciteActuelle),
      capaciteTotale: Number(raw.capaciteTotale),
      ville: raw.ville.trim(),
      nomEntrepot: raw.nomEntrepot.trim(),
      responsableSite: raw.responsableSite.trim(),
    };
    this.saving.set(true);
    const request = this.warehouseId
      ? this.warehouses.update(this.warehouseId, payload)
      : this.warehouses.create(payload);
    request
      .pipe(finalize(() => this.saving.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (warehouse) => {
          this.form.markAsPristine();
          void this.router.navigate(['/entrepots', warehouse.id]);
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
