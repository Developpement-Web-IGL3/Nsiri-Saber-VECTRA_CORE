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
import { WarehouseService } from '../../core/warehouses/warehouse.service';
import { Warehouse } from '../../core/warehouses/warehouse.models';
import { ShipmentInput, ShipmentStatus } from '../../core/shipments/shipment.models';
import { ShipmentService } from '../../core/shipments/shipment.service';

@Component({
  selector: 'app-shipment-form-page',
<<<<<<< HEAD
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
=======
  imports: [ReactiveFormsModule, RouterLink],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './shipment-form-page.html',
  styleUrl: './shipment-form-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShipmentFormPage implements OnInit, DirtyFormPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly warehousesService = inject(WarehouseService);
  private readonly service = inject(ShipmentService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
<<<<<<< HEAD
      window.confirm(
        this.i18n.translate('Vos modifications ne sont pas enregistrées. Quitter cette page ?'),
      )
=======
      window.confirm('Vos modifications ne sont pas enregistrées. Quitter cette page ?')
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
