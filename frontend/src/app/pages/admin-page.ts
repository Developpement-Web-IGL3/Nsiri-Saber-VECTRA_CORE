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
import { Router } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { AdminService } from '../core/admin/admin.service';
import { AdminCompany, AdminUser, EditableUserRole, UserDraft } from '../core/admin/admin.models';
import { AuthService } from '../core/auth/auth.service';
import { UserStatus } from '../core/auth/auth.models';

@Component({
  selector: 'app-admin-page',
  imports: [ReactiveFormsModule],
  template: `
    <main class="admin-page">
      <div class="mx-auto max-w-7xl">
        <header class="admin-top">
          <div>
            <p class="eyebrow">
              VECTRA CORE · ADMINISTRATION
            </p>
            <h1>Console système</h1>
            <p>Entreprises et accès de la plateforme</p>
          </div>
          <button
            type="button"
            class="button button-quiet"
            (click)="logout()"
          >
            Se déconnecter
          </button>
        </header>

        @if (error()) {
          <div
            class="mt-5 rounded-xl border border-rose-900 bg-rose-950/50 px-4 py-3 text-sm text-rose-200"
            role="alert"
          >
            {{ error() }}
          </div>
        }
        @if (success()) {
          <div
            class="mt-5 rounded-xl border border-emerald-900 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200"
            role="status"
          >
            {{ success() }}
          </div>
        }

        <section class="admin-grid">
          <article class="panel admin-company-panel">
            <h2 class="text-lg font-semibold">Créer une entreprise</h2>
            <p class="mt-1 text-sm text-slate-400">
              Elle sera ouverte aux demandes d’accès dès sa création.
            </p>
            <form
              class="mt-5 space-y-4"
              [formGroup]="companyForm"
              (ngSubmit)="submitCompany()"
              novalidate
            >
              <label class="block text-sm font-medium text-slate-300"
                >Nom de l’entreprise<input
                  formControlName="nom"
                  class="field"
                  placeholder="Ex. Atlas Distribution"
              /></label>
              <button class="primary" type="submit" [disabled]="savingCompany()">
                {{ savingCompany() ? 'Création…' : 'Créer l’entreprise' }}
              </button>
            </form>
          </article>
          <article class="panel admin-company-panel">
            <div class="flex items-end justify-between gap-4">
              <div>
                <h2 class="text-lg font-semibold">Entreprises</h2>
                <p class="mt-1 text-sm text-slate-400">{{ companies().length }} entreprise(s)</p>
              </div>
              <button
                type="button"
                class="text-sm font-medium text-cyan-300 hover:text-cyan-200"
                (click)="load()"
              >
                Actualiser
              </button>
            </div>
            @if (loading()) {
              <p class="py-10 text-center text-sm text-slate-400">Chargement des données…</p>
            } @else if (!companies().length) {
              <p class="py-10 text-center text-sm text-slate-400">Aucune entreprise enregistrée.</p>
            } @else {
              <div class="mt-5 space-y-3">
                @for (company of companies(); track company.id) {
                  <div
                    class="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                  >
                    <div class="min-w-0">
                      <p class="truncate font-medium">{{ company.nom }}</p>
                      <p class="mt-1 truncate text-xs text-slate-500">{{ company.slug }}</p>
                    </div>
                    <span
                      class="shrink-0 rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300"
                      >{{ company._count?.users ?? 0 }} comptes</span
                    >
                  </div>
                }
              </div>
            }
          </article>
        </section>

        <section class="panel admin-users-panel mt-6">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 class="text-lg font-semibold">Comptes utilisateurs</h2>
              <p class="mt-1 text-sm text-slate-400">
                Activation et rôle des comptes de la plateforme.
              </p>
            </div>
            <span class="text-sm text-slate-500">{{ users().length }} compte(s)</span>
          </div>
          @if (loading()) {
            <p class="py-10 text-center text-sm text-slate-400">Chargement des comptes…</p>
          } @else if (!users().length) {
            <p class="py-10 text-center text-sm text-slate-400">Aucun compte à afficher.</p>
          } @else {
          <div class="admin-table-wrap mt-5">
              <table class="admin-table min-w-[780px]">
                <thead class="text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th class="pb-3 pr-4">Personne</th>
                    <th class="pb-3 pr-4">Entreprise</th>
                    <th class="pb-3 pr-4">Rôle</th>
                    <th class="pb-3 pr-4">Statut</th>
                    <th class="pb-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  @for (user of users(); track user.id) {
                    <tr class="border-t border-slate-800 align-middle">
                      <td class="py-4 pr-4">
                        <p class="font-medium">{{ user.nomComplet }}</p>
                        <p class="mt-1 text-xs text-slate-500">{{ user.email }}</p>
                      </td>
                      <td class="py-4 pr-4 text-slate-300">
                        {{ user.company?.nom ?? 'Administration système' }}
                      </td>
                      <td class="py-4 pr-4">
                        @if (user.role === 'ADMIN') {
                      <span class="account-status"
                            >ADMIN</span
                          >
                        } @else {
                          <select
                            class="select"
                            [value]="draftFor(user).role"
                            (change)="setRole(user.id, $any($event.target).value)"
                          >
                            <option value="PDG">PDG</option>
                            <option value="CHEF_EQUIPE">Chef d’équipe</option>
                            <option value="EMPLOYE">Employé</option>
                          </select>
                        }
                      </td>
                      <td class="py-4 pr-4">
                        <select
                          class="select"
                          [value]="draftFor(user).status"
                          (change)="setStatus(user.id, $any($event.target).value)"
                        >
                          <option value="EN_ATTENTE">En attente</option>
                          <option value="ACTIF">Actif</option>
                          <option value="SUSPENDU">Suspendu</option>
                        </select>
                      </td>
                      <td class="py-4">
                        <button
                          class="table-action"
                          type="button"
                          [disabled]="savingUserId() === user.id || !hasChanges(user)"
                          (click)="saveUser(user)"
                        >
                          {{ savingUserId() === user.id ? 'Enregistrement…' : 'Enregistrer' }}
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      </div>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .admin-page { padding-top: 0; background: #f4f6fb; }
      .admin-heading { display: block; padding: 24px 0 18px; }
      .admin-grid { margin-top: 8px; }
      .admin-company-panel, .admin-users-panel { padding: 1.25rem; }
      .admin-top h1 { margin: 8px 0 3px; font-size: 1.8rem; }
      .admin-top p:not(.eyebrow) { margin: 0; color: #6f7d90; font-size: 12px; }
      .admin-page .panel { border-color: #e2e6ec; background: #fff; box-shadow: 0 8px 24px #25365a0a; }
      .field,
      .select {
        display: block;
        width: 100%;
        margin-top: 0.5rem;
        border: 1px solid #dfe4ea;
        border-radius: 0.7rem;
        background: white;
        padding: 0.7rem 0.8rem;
        color: #26354b;
        outline: none;
      }
      .field:focus,
      .select:focus {
        border-color: #7483dc;
        box-shadow: 0 0 0 3px rgb(83 102 214 / 0.12);
      }
      .primary {
        width: 100%;
        border-radius: 0.7rem;
        background: #dfe4ff;
        padding: 0.75rem 1rem;
        color: #414a83;
        font-weight: 600;
      }
      .primary:hover:not(:disabled) {
        background: #d2dbff;
      }
      .primary:disabled {
        cursor: not-allowed;
        opacity: 0.55;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly admin = inject(AdminService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly companies = signal<AdminCompany[]>([]);
  readonly users = signal<AdminUser[]>([]);
  readonly drafts = signal<Record<number, UserDraft>>({});
  readonly loading = signal(true);
  readonly savingCompany = signal(false);
  readonly savingUserId = signal<number | null>(null);
  readonly error = signal('');
  readonly success = signal('');
  readonly companyForm = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.error.set('');
    this.loading.set(true);
    forkJoin({ companies: this.admin.companies(), users: this.admin.users() })
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.companies.set(result.companies);
          this.users.set(result.users);
          this.drafts.set({});
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  draftFor(user: AdminUser): UserDraft {
    return this.drafts()[user.id] ?? { role: user.role, status: user.status };
  }

  setRole(id: number, role: EditableUserRole): void {
    this.drafts.update((drafts) => ({
      ...drafts,
      [id]: { ...this.draftFor(this.users().find((user) => user.id === id)!), role },
    }));
  }
  setStatus(id: number, status: UserStatus): void {
    this.drafts.update((drafts) => ({
      ...drafts,
      [id]: { ...this.draftFor(this.users().find((user) => user.id === id)!), status },
    }));
  }

  hasChanges(user: AdminUser): boolean {
    const draft = this.draftFor(user);
    return (user.role !== 'ADMIN' && draft.role !== user.role) || draft.status !== user.status;
  }

  submitCompany(): void {
    this.error.set('');
    this.success.set('');
    this.companyForm.markAllAsTouched();
    if (this.companyForm.invalid) {
      this.error.set('Le nom doit contenir entre 2 et 120 caractères.');
      return;
    }
    this.savingCompany.set(true);
    this.admin
      .createCompany(this.companyForm.controls.nom.value.trim())
      .pipe(finalize(() => this.savingCompany.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (company) => {
          this.companyForm.reset();
          this.success.set(`${company.nom} a été créée.`);
          this.load();
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  saveUser(user: AdminUser): void {
    this.error.set('');
    this.success.set('');
    this.savingUserId.set(user.id);
    const draft = this.draftFor(user);
    const changes: Partial<UserDraft> = { status: draft.status };
    if (user.role !== 'ADMIN' && draft.role !== user.role) changes.role = draft.role;
    this.admin
      .updateUser(user.id, changes)
      .pipe(finalize(() => this.savingUserId.set(null)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.users.update((users) =>
            users.map((entry) => (entry.id === updated.id ? updated : entry)),
          );
          this.drafts.update((drafts) => {
            const remaining = { ...drafts };
            delete remaining[user.id];
            return remaining;
          });
          this.success.set(`Le compte de ${updated.nomComplet} a été mis à jour.`);
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
