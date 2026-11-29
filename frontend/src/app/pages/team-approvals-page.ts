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
    <div class="mx-auto max-w-5xl text-slate-100">
      <header class="border-b border-slate-800 pb-6">
        <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
          GESTION · ÉQUIPE
        </p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight">Accès de l’équipe</h1>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
          Approuvez les demandes d’accès et suspendez les comptes qui ne doivent plus accéder à
          votre espace.
        </p>
      </header>

      @if (error()) {
        <p
          class="mt-5 rounded-xl border border-rose-900 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
          role="alert"
        >
          {{ error() }}
        </p>
      }
      @if (notice()) {
        <p
          class="mt-5 rounded-xl border border-emerald-900 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200"
          role="status"
        >
          {{ notice() }}
        </p>
      }

      <section
        class="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50"
        aria-labelledby="members-heading"
      >
        <div
          class="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 px-5 py-4 sm:px-6"
        >
          <div>
            <h2 id="members-heading" class="text-lg font-semibold">Membres et demandes</h2>
            <p class="mt-1 text-sm text-slate-400">
              {{ members().length }} compte(s) dans votre entreprise
            </p>
          </div>
          <button
            type="button"
            class="min-h-10 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:border-cyan-700 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
            (click)="load()"
            [disabled]="loading()"
          >
            Actualiser
          </button>
        </div>

        @if (loading()) {
          <p class="px-6 py-12 text-center text-sm text-slate-400" role="status">
            Chargement des membres…
          </p>
        } @else if (!members().length) {
          <div class="px-6 py-12 text-center">
            <p class="font-medium">Aucune demande ni membre à afficher</p>
            <p class="mt-2 text-sm text-slate-400">
              Les nouvelles inscriptions de votre entreprise apparaîtront ici.
            </p>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full min-w-[640px] text-left text-sm">
              <thead class="bg-slate-950/50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" class="px-5 py-3 sm:px-6">Membre</th>
                  <th scope="col" class="px-4 py-3">Rôle</th>
                  <th scope="col" class="px-4 py-3">Statut</th>
                  <th scope="col" class="px-5 py-3 text-right sm:px-6">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (member of members(); track member.id) {
                  <tr class="border-t border-slate-800">
                    <td class="px-5 py-4 sm:px-6">
                      <p class="font-medium">{{ member.nomComplet }}</p>
                      <p class="mt-1 text-xs text-slate-400">
                        {{ member.email }} · {{ member.username }}
                      </p>
                    </td>
                    <td class="px-4 py-4 text-slate-300">{{ roleLabel(member.role) }}</td>
                    <td class="px-4 py-4">
                      <span
                        class="inline-flex rounded-full border px-2.5 py-1 text-xs font-medium"
                        [class]="statusClass(member.status)"
                        >{{ statusLabel(member.status) }}</span
                      >
                    </td>
                    <td class="px-5 py-4 text-right sm:px-6">
                      @if (member.status !== 'ACTIF') {
                        <button
                          type="button"
                          class="min-h-10 rounded-lg bg-cyan-700 px-3 py-2 text-xs font-semibold text-white hover:bg-cyan-600 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                          [disabled]="updatingId() === member.id"
                          (click)="setStatus(member, 'ACTIF')"
                        >
                          {{
                            updatingId() === member.id
                              ? 'Mise à jour…'
                              : member.status === 'EN_ATTENTE'
                                ? 'Approuver'
                                : 'Réactiver'
                          }}
                        </button>
                      } @else {
                        <button
                          type="button"
                          class="min-h-10 rounded-lg border border-rose-900 px-3 py-2 text-xs font-medium text-rose-200 hover:bg-rose-950/50 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-300"
                          [disabled]="updatingId() === member.id"
                          (click)="setStatus(member, 'SUSPENDU')"
                        >
                          {{ updatingId() === member.id ? 'Mise à jour…' : 'Suspendre' }}
                        </button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <p class="border-t border-slate-800 px-5 py-3 text-xs leading-5 text-slate-500 sm:px-6">
            La suspension prend effet dès la prochaine requête du compte concerné.
          </p>
        }
      </section>
    </div>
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
