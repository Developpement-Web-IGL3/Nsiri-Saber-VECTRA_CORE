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
import { DashboardOverview } from '../core/dashboard/dashboard.models';
import { DashboardService } from '../core/dashboard/dashboard.service';
import { ShipmentStatus } from '../core/shipments/shipment.models';

@Component({
  selector: 'app-overview-page',
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    <section class="page-wrap">
      <header class="page-heading"><div><p class="eyebrow">RÉSEAU INTERNATIONAL</p><h1>Vue exécutive</h1><p class="page-subtitle">La performance opérationnelle, réunie en un regard.</p></div><div class="heading-actions"><span class="sync-label"><span></span>Actualisé à l’instant</span><button class="button button-secondary" type="button" (click)="load()" [disabled]="loading()"><span class="refresh-icon">↻</span>Actualiser</button></div></header>
      @if (error()) { <div class="callout callout-error" role="alert"><strong>Connexion interrompue</strong><span>{{ error() }}</span><button class="button button-secondary" type="button" (click)="load()">Réessayer</button></div> }
      @if (loading() && !overview()) { <div class="loading-panel" role="status"><span class="spinner"></span>Chargement des données du réseau…</div> }
      @if (overview(); as data) {
        <div class="kpi-grid">
          <a class="kpi-card" routerLink="/expeditions"><span class="kpi-icon indigo">↗</span><span class="kpi-copy"><span class="kpi-title">Expéditions actives</span><strong>{{ data.expeditions.nombreActif | number }}</strong><span class="kpi-trend">Flux en préparation, transit et douane</span></span></a>
          <a class="kpi-card" routerLink="/expeditions"><span class="kpi-icon emerald">€</span><span class="kpi-copy"><span class="kpi-title">Valeur déclarée active</span><strong>{{ data.expeditions.valeurDeclareeActive | number:'1.0-2' }}</strong><span class="kpi-trend">Montants saisis · devise non normalisée</span></span></a>
          <a class="kpi-card" routerLink="/entrepots"><span class="kpi-icon amber">⌂</span><span class="kpi-copy"><span class="kpi-title">Entrepôts actifs</span><strong>{{ data.sites.nombreActif | number }}</strong><span class="kpi-trend">{{ data.sites.tauxOccupationPourcentage | number:'1.0-1' }}% de capacité occupée</span></span></a>
          <a class="kpi-card" routerLink="/expeditions"><span class="kpi-icon slate">⌘</span><span class="kpi-copy"><span class="kpi-title">Droits de douane estimés</span><strong>{{ data.expeditions.droitsDouaniersEstimes | number:'1.0-2' }}</strong><span class="kpi-trend">Estimation selon le taux du pays d’arrivée</span></span></a>
        </div>
        <div class="dashboard-grid">
          <section class="panel network-panel"><header class="panel-heading"><div><p class="eyebrow">COUVERTURE RÉGIONALE</p><h2>Marchés logistiques</h2></div><a routerLink="/pays" class="text-link">Tous les marchés <span>→</span></a></header>
            <div class="market-list">@for (country of data.expeditions.repartitionPaysArrivee; track country.id) { <a class="market-row" routerLink="/expeditions"><span class="market-code">{{ country.codeIso }}</span><span class="market-row-main"><strong>{{ country.nomPays }}</strong><small>{{ country.nombreExpeditions }} expédition(s) · droits estimés {{ country.droitsEstimes | number:'1.0-0' }}</small></span><span class="market-row-meter"><span><i [style.width.%]="marketPercent(country.valeurDeclaree)"></i></span><strong>{{ country.valeurDeclaree | number:'1.0-0' }}</strong></span></a> } @empty { <div class="empty-state">Aucun marché actif pour votre périmètre.</div> }</div>
            <footer class="panel-foot"><span class="dot dot-indigo"></span>{{ data.expeditions.repartitionPaysArrivee.length }} marchés connectés<span class="foot-separator">·</span>{{ data.sites.nombreActif }} sites actifs</footer>
          </section>
          <section class="panel shipment-panel"><header class="panel-heading"><div><p class="eyebrow">FLUX EN COURS</p><h2>Activité récente</h2></div><a routerLink="/expeditions" class="text-link">Voir le registre <span>→</span></a></header>
            <div class="activity-list">@for (shipment of data.expeditions.recentes; track shipment.id) { <a class="activity-row" [routerLink]="['/expeditions', shipment.id]"><span class="activity-icon">⇢</span><span class="activity-copy"><strong>{{ shipment.referenceCargaison }}</strong><small>{{ shipment.entrepotDepart.nomEntrepot }} → {{ shipment.entrepotArrivee.nomEntrepot }} · {{ shipment.updatedAt | date:'d MMM, HH:mm' }}</small></span><span class="activity-value">{{ shipment.valeurMarchandise | number:'1.0-2' }}<small>{{ label(shipment.statut) }}</small></span></a> } @empty { <div class="empty-state">Aucun mouvement récent.</div> }</div>
          </section>
          <section class="panel alerts-panel"><header class="panel-heading"><div><p class="eyebrow">VIGILANCE CAPACITÉ</p><h2>Sites sous tension</h2></div><span class="alert-count" [class.alert-count-hot]="data.sites.alertes.length">{{ data.sites.alertes.length }} alertes</span></header>
            @if (data.sites.alertes.length) { <div class="alert-list">@for (site of data.sites.alertes; track site.id) { <a class="alert-row" [routerLink]="['/entrepots', site.id]"><span class="alert-mark">!</span><span class="alert-copy"><strong>{{ site.nomEntrepot }}</strong><small>{{ site.ville }}, {{ site.pays.nomPays }}</small></span><span class="alert-percent">{{ site.tauxOccupationPourcentage | number:'1.0-0' }}%</span></a> }</div> } @else { <div class="calm-state"><span>✓</span><strong>Capacité sous contrôle</strong><small>Aucun site au-dessus du seuil de saturation.</small></div> }
          </section>
          <section class="panel customs-panel"><div class="customs-top"><span class="customs-symbol">⌘</span><span class="eyebrow">EXPOSITION DOUANIÈRE</span></div><h2>{{ data.expeditions.droitsDouaniersEstimes | number:'1.0-2' }}</h2><p>Droits estimés sur les marchandises en transit actif, selon le taux de chaque pays de destination.</p><a routerLink="/expeditions" class="text-link">Détail des flux <span>→</span></a></section>
          <section class="panel status-panel"><header class="panel-heading"><div><p class="eyebrow">SUIVI DES EXPÉDITIONS</p><h2>Répartition des flux</h2></div><span class="status-total">{{ data.expeditions.nombreActif }} au total</span></header><div class="status-bars">@for (row of data.expeditions.repartitionStatuts; track row.statut) { <div class="status-bar-row"><span>{{ label(row.statut) }}</span><span class="status-track"><i [class]="'status-fill fill-' + row.statut.toLowerCase()" [style.width.%]="barPercent(row.nombre)"></i></span><strong>{{ row.nombre }}</strong></div> }</div></section>
        </div>
        <p class="panel-foot">Données actualisées le {{ data.generatedAt | date:'medium' }} · Les droits affichés sont indicatifs.</p>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(DashboardService);
  readonly overview = signal<DashboardOverview | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly maxStatusCount = computed(() =>
    Math.max(
      0,
      ...(this.overview()?.expeditions.repartitionStatuts.map((row) => row.nombre) ?? []),
    ),
  );
  readonly maxCountryValue = computed(() =>
    Math.max(0, ...(this.overview()?.expeditions.repartitionPaysArrivee.map((row) => row.valeurDeclaree) ?? [])),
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
