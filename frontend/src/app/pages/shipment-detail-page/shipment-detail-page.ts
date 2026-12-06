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
import { Shipment, ShipmentStatus } from '../../core/shipments/shipment.models';
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
import { ShipmentService } from '../../core/shipments/shipment.service';

@Component({
  selector: 'app-shipment-detail-page',
<<<<<<< HEAD
  imports: [RouterLink, DatePipe, DecimalPipe, TranslatePipe],
=======
  imports: [RouterLink, DatePipe, DecimalPipe],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './shipment-detail-page.html',
  styleUrl: './shipment-detail-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShipmentDetailPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(ShipmentService);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
  remove(item: Shipment) {
    if (
      !window.confirm(
<<<<<<< HEAD
        this.i18n.translate(
          'Supprimer l’expédition « {reference} » et libérer sa capacité réservée ?',
          { reference: item.referenceCargaison },
        ),
=======
        `Supprimer l’expédition « ${item.referenceCargaison} » et libérer sa capacité réservée ?`,
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
