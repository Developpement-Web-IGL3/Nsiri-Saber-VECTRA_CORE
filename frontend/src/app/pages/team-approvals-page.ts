import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { finalize } from 'rxjs';
import { TeamMember } from '../core/team/team.models';
import { TeamService } from '../core/team/team.service';

@Component({
  selector: 'app-team-approvals-page',
  template: `
    <section class="page-wrap team-access-page"><header class="page-heading"><div><p class="eyebrow">GESTION · ÉQUIPE</p><h1>Accès de l’équipe</h1><p class="page-subtitle">Approuvez les demandes d’accès et suspendez les comptes de votre entreprise.</p></div><button class="button button-secondary" type="button" (click)="load()" [disabled]="loading()">Actualiser</button></header>
      @if (error()) { <div class="callout callout-error" role="alert">{{ error() }}</div> } @if (notice()) { <div class="callout callout-success" role="status">{{ notice() }}</div> }
      <section class="panel team-access-panel" aria-labelledby="members-heading"><header class="panel-heading"><div><span class="eyebrow">COLLABORATEURS</span><h2 id="members-heading">Membres et demandes</h2></div><span class="panel-count">{{ members().length }}</span></header>
        @if (loading()) { <p class="team-empty" role="status">Chargement des membres…</p> } @else if (!members().length) { <div class="team-empty"><strong>Aucune demande ni membre à afficher</strong><p>Les nouvelles inscriptions de votre entreprise apparaîtront ici.</p></div> } @else {
          <div class="team-member-list">@for (member of members(); track member.id) { <article class="team-member-row"><span class="company-avatar">{{ member.nomComplet.slice(0,1).toUpperCase() }}</span><span class="team-member-copy"><strong>{{ member.nomComplet }}</strong><small>{{ member.email }} · {{ member.username }}</small></span><span class="team-member-role">{{ roleLabel(member.role) }}</span><span class="account-status" [class.status-pending]="member.status === 'EN_ATTENTE'" [class.status-suspended]="member.status === 'SUSPENDU'">{{ statusLabel(member.status) }}</span><span class="team-member-actions">@if (member.status !== 'ACTIF') { <button class="button button-primary" type="button" [disabled]="updatingId() === member.id" (click)="setStatus(member, 'ACTIF')">{{ updatingId() === member.id ? 'Mise à jour…' : member.status === 'EN_ATTENTE' ? 'Approuver' : 'Réactiver' }}</button> } @else { <button class="button button-secondary danger-text" type="button" [disabled]="updatingId() === member.id" (click)="setStatus(member, 'SUSPENDU')">{{ updatingId() === member.id ? 'Mise à jour…' : 'Suspendre' }}</button> }</span></article> }</div>
          <p class="team-access-note">La suspension prend effet dès la prochaine requête du compte concerné.</p>
        }
      </section>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamApprovalsPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(TeamService);
  readonly members = signal<TeamMember[]>([]);
  readonly loading = signal(true);
  readonly updatingId = signal<number | null>(null);
  readonly error = signal('');
  readonly notice = signal('');

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.service
      .members()
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (members) => this.members.set(members),
        error: (error: Error) => this.error.set(error.message),
      });
  }

  setStatus(member: TeamMember, status: 'ACTIF' | 'SUSPENDU') {
    this.error.set('');
    this.notice.set('');
    this.updatingId.set(member.id);
    this.service
      .updateStatus(member.id, status)
      .pipe(finalize(() => this.updatingId.set(null)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.members.update((members) =>
            members.map((candidate) => (candidate.id === updated.id ? updated : candidate)),
          );
          this.notice.set(
            status === 'ACTIF'
              ? `Accès de ${updated.nomComplet} activé.`
              : `Accès de ${updated.nomComplet} suspendu.`,
          );
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  roleLabel(role: TeamMember['role']) {
    return { PDG: 'PDG', CHEF_EQUIPE: 'Chef d’équipe', EMPLOYE: 'Employé' }[role];
  }
  statusLabel(status: TeamMember['status']) {
    return { EN_ATTENTE: 'En attente', ACTIF: 'Actif', SUSPENDU: 'Suspendu' }[status];
  }
  statusClass(status: TeamMember['status']) {
    return {
      EN_ATTENTE: 'border-amber-900 bg-amber-950/40 text-amber-200',
      ACTIF: 'border-emerald-900 bg-emerald-950/40 text-emerald-200',
      SUSPENDU: 'border-slate-700 bg-slate-800 text-slate-300',
    }[status];
  }
}
