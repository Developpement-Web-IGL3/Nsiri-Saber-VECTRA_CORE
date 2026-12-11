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
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-overview-page',
  imports: [DatePipe, DecimalPipe, RouterLink, TranslatePipe],
  templateUrl: './overview-page.html',
  styleUrl: './overview-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(DashboardService);
  readonly i18n = inject(LanguageService);
  readonly overview = signal<DashboardOverview | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  freshnessLabel(): string {
    if (this.loading()) return this.i18n.translate('Actualisation…');
    const generatedAt = this.overview()?.generatedAt;
    if (!generatedAt) return this.i18n.translate('Aucune donnée actualisée');
    const timestamp = Date.parse(generatedAt);
    if (!Number.isFinite(timestamp)) return this.i18n.translate('Date d’actualisation inconnue');
    const formatted = new Intl.DateTimeFormat(this.i18n.locale(), {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(timestamp);
    return this.error()
      ? this.i18n.translate('Données du {date} · échec de mise à jour', { date: formatted })
      : this.i18n.translate('Données au {date}', { date: formatted });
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
    return this.i18n.translate(
      {
        EN_PREPARATION: 'En préparation',
        EN_TRANSIT: 'En transit',
        DEDOUANEMENT: 'Dédouanement',
        LIVRE: 'Livré',
      }[status],
    );
  }
}
