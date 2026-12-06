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
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-team-approvals-page',
  imports: [TranslatePipe],
=======

@Component({
  selector: 'app-team-approvals-page',
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './team-approvals-page.html',
  styleUrl: './team-approvals-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamApprovalsPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(TeamService);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
<<<<<<< HEAD
        ? this.i18n.translate(
            'suspendre l’accès de {name} ? Le changement prendra effet à sa prochaine requête.',
            { name: member.nomComplet },
          )
        : this.i18n.translate(
            `${member.status === 'EN_ATTENTE' ? 'approuver' : 'réactiver'} l’accès de {name} ?`,
            { name: member.nomComplet },
          );
    if (
      typeof globalThis.confirm === 'function' &&
      !globalThis.confirm(`${this.i18n.translate('Confirmer')} : ${action}`)
    )
=======
        ? `suspendre l’accès de ${member.nomComplet} ? Le changement prendra effet à sa prochaine requête.`
        : `${member.status === 'EN_ATTENTE' ? 'approuver' : 'réactiver'} l’accès de ${member.nomComplet} ?`;
    if (typeof globalThis.confirm === 'function' && !globalThis.confirm(`Confirmer : ${action}`))
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
<<<<<<< HEAD
            this.i18n.translate(
              status === 'ACTIF' ? 'Accès de {name} activé.' : 'Accès de {name} suspendu.',
              { name: updated.nomComplet },
            ),
=======
            status === 'ACTIF'
              ? `Accès de ${updated.nomComplet} activé.`
              : `Accès de ${updated.nomComplet} suspendu.`,
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
          );
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  roleLabel(role: TeamMember['role']) {
<<<<<<< HEAD
    return this.i18n.translate(
      { PDG: 'PDG', CHEF_EQUIPE: 'Chef d’équipe', EMPLOYE: 'Employé' }[role],
    );
  }
  statusLabel(status: TeamMember['status']) {
    return this.i18n.translate(
      { EN_ATTENTE: 'En attente', ACTIF: 'Actif', SUSPENDU: 'Suspendu' }[status],
    );
=======
    return { PDG: 'PDG', CHEF_EQUIPE: 'Chef d’équipe', EMPLOYE: 'Employé' }[role];
  }
  statusLabel(status: TeamMember['status']) {
    return { EN_ATTENTE: 'En attente', ACTIF: 'Actif', SUSPENDU: 'Suspendu' }[status];
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  }
  statusClass(status: TeamMember['status']) {
    return {
      EN_ATTENTE: 'border-amber-900 bg-amber-950/40 text-amber-200',
      ACTIF: 'border-emerald-900 bg-emerald-950/40 text-emerald-200',
      SUSPENDU: 'border-slate-700 bg-slate-800 text-slate-300',
    }[status];
  }
}
