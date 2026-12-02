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
import { DashboardOverview } from '../../core/dashboard/dashboard.models';
import { DashboardService } from '../../core/dashboard/dashboard.service';
import { ShipmentStatus } from '../../core/shipments/shipment.models';

@Component({
  selector: 'app-overview-page',
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './overview-page.html',
  styleUrl: './overview-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(DashboardService);
  readonly overview = signal<DashboardOverview | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  freshnessLabel(): string {
    if (this.loading()) return 'Actualisation en cours…';
    const generatedAt = this.overview()?.generatedAt;
    if (!generatedAt) return 'Aucune donnée actualisée';
    const timestamp = Date.parse(generatedAt);
    if (!Number.isFinite(timestamp)) return 'Date d’actualisation inconnue';
    const formatted = new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(timestamp);
    return this.error()
      ? `Données du ${formatted} · échec de mise à jour`
      : `Données au ${formatted}`;
  }
  readonly maxStatusCount = computed(() =>
    Math.max(
      0,
      ...(this.overview()?.expeditions.repartitionStatuts.map((row) => row.nombre) ?? []),
    ),
  );
  readonly maxCountryValue = computed(() =>
    Math.max(
      0,
      ...(this.overview()?.expeditions.repartitionPaysArrivee.map((row) => row.valeurDeclaree) ??
        []),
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
  marketPercent(value: number) {
    const max = this.maxCountryValue();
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
