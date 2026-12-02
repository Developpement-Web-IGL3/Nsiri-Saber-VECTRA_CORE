import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { finalize } from 'rxjs';
import { TeamMember } from '../../core/team/team.models';
import { TeamService } from '../../core/team/team.service';

@Component({
  selector: 'app-team-approvals-page',
  templateUrl: './team-approvals-page.html',
  styleUrl: './team-approvals-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamApprovalsPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(TeamService);
  readonly members = signal<TeamMember[]>([]);
  readonly search = signal('');
  readonly filteredMembers = computed(() => {
    const query = this.search().trim().toLocaleLowerCase('fr-FR');
    if (!query) return this.members();
    return this.members().filter((member) =>
      [member.nomComplet, member.email, member.username]
        .join(' ')
        .toLocaleLowerCase('fr-FR')
        .includes(query),
    );
  });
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
    const action =
      status === 'SUSPENDU'
        ? `suspendre l’accès de ${member.nomComplet} ? Le changement prendra effet à sa prochaine requête.`
        : `${member.status === 'EN_ATTENTE' ? 'approuver' : 'réactiver'} l’accès de ${member.nomComplet} ?`;
    if (typeof globalThis.confirm === 'function' && !globalThis.confirm(`Confirmer : ${action}`))
      return;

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
