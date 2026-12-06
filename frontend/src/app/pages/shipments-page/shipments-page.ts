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
import { ShipmentService } from '../../core/shipments/shipment.service';
import { Shipment, ShipmentStatus } from '../../core/shipments/shipment.models';
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { EmptyState } from '../../shared/empty-state/empty-state';

@Component({
  selector: 'app-shipments-page',
  imports: [RouterLink, DatePipe, TranslatePipe, EmptyState],
=======

@Component({
  selector: 'app-shipments-page',
  imports: [RouterLink, DatePipe],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './shipments-page.html',
  styleUrl: './shipments-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShipmentsPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(ShipmentService);
  private readonly route = inject(ActivatedRoute);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
<<<<<<< HEAD
    return this.i18n.translate(
      {
        EN_PREPARATION: 'En préparation',
        EN_TRANSIT: 'En transit',
        DEDOUANEMENT: 'Dédouanement',
        LIVRE: 'Livré',
      }[status],
    );
=======
    return {
      EN_PREPARATION: 'En préparation',
      EN_TRANSIT: 'En transit',
      DEDOUANEMENT: 'Dédouanement',
      LIVRE: 'Livré',
    }[status];
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  }
}
