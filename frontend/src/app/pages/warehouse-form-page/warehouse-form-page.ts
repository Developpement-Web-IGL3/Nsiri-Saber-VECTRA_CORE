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
import { DirtyFormPage } from '../../core/auth/unsaved-changes.guard';
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
import { Country } from '../../core/countries/country.models';
import { CountryService } from '../../core/countries/country.service';
import { WarehouseInput } from '../../core/warehouses/warehouse.models';
import { WarehouseService } from '../../core/warehouses/warehouse.service';

@Component({
  selector: 'app-warehouse-form-page',
<<<<<<< HEAD
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
=======
  imports: [ReactiveFormsModule, RouterLink],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './warehouse-form-page.html',
  styleUrl: './warehouse-form-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WarehouseFormPage implements OnInit, DirtyFormPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly countries = inject(CountryService);
  private readonly warehouses = inject(WarehouseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
<<<<<<< HEAD
      window.confirm(
        this.i18n.translate('Vos modifications ne sont pas enregistrées. Quitter cette page ?'),
      )
=======
      window.confirm('Vos modifications ne sont pas enregistrées. Quitter cette page ?')
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
