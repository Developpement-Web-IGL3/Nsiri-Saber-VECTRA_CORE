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
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { AdminService } from '../core/admin/admin.service';
import { AdminCompany, AdminUser, EditableUserRole, UserDraft } from '../core/admin/admin.models';
import { AuthService } from '../core/auth/auth.service';
import { UserStatus } from '../core/auth/auth.models';

@Component({
  selector: 'app-admin-page',
  imports: [ReactiveFormsModule, DecimalPipe],
  template: `
    <main class="admin-page">
      <header class="admin-top"><a class="brand login-brand" href="/admin"><span class="brand-mark">V</span><span><strong>VECTRA</strong><small>ADMIN CONSOLE</small></span></a><div class="admin-top-right"><span class="admin-signal"></span>SYSTEM ADMIN<span class="admin-user">{{ auth.user()?.username }}</span><button class="button button-secondary logout-button" type="button" (click)="logout()">Déconnexion</button></div></header>
      @if (error()) { <p class="auth-error" role="alert">{{ error() }}</p> }
      @if (success()) { <p class="auth-success" role="status">{{ success() }}</p> }
      <section class="admin-heading"><div><p class="eyebrow">CONTRÔLE DE LA PLATEFORME</p><h1>Console d’administration</h1><p>Entreprises, demandes d’accès et rôles utilisateurs, réunis dans un seul tableau de bord.</p></div><div class="admin-stat"><span>ORGANISATIONS</span><strong>{{ companies().length | number:'2.0' }}</strong></div><div class="admin-stat"><span>COMPTES À VALIDER</span><strong>{{ pendingCount() | number:'2.0' }}</strong></div></section>
      <div class="admin-grid">
        <section class="panel admin-company-panel"><header class="panel-heading"><div><span class="eyebrow">TENANTS</span><h2>Entreprises</h2></div><span class="panel-count">{{ companies().length }}</span></header>
          <form class="company-create" [formGroup]="companyForm" (ngSubmit)="submitCompany()"><label for="company-name">Ajouter une entreprise</label><div><input id="company-name" formControlName="nom" placeholder="Nom de l’entreprise" required><button class="button button-primary" type="submit" [disabled]="companyForm.invalid || savingCompany()">{{ savingCompany() ? '…' : 'Créer' }}</button></div></form>
          @if (loading()) { <p class="empty-state">Chargement des entreprises…</p> } @else {
            <div class="company-list">@for (company of companies(); track company.id) { <article class="company-row"><span class="company-avatar">{{ company.nom.slice(0, 1).toUpperCase() }}</span><span class="company-row-main"><strong>{{ company.nom }}</strong><small>{{ company.slug }}</small></span><span class="company-metrics"><b>{{ company._count?.users ?? 0 }}</b><small>comptes</small></span><span class="company-active"><i></i>{{ company.active ? 'Active' : 'Inactive' }}</span></article> } @empty { <p class="empty-state">Aucune entreprise créée.</p> }</div>
          }
        </section>
        <section class="panel admin-users-panel"><header class="panel-heading"><div><span class="eyebrow">IDENTITÉS</span><h2>Comptes utilisateurs</h2></div><span class="panel-count">{{ users().length }}</span><button type="button" class="text-link" (click)="load()">Actualiser</button></header>
          @if (loading()) { <p class="empty-state">Chargement des comptes…</p> } @else {
            <div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Collaborateur</th><th>Entreprise</th><th>Fonction</th><th>Accès</th><th>Action</th></tr></thead><tbody>
              @for (user of users(); track user.id) { <tr><td><strong>{{ user.nomComplet }}</strong><small>{{ user.username }} · {{ user.email }}</small></td><td>{{ user.company?.nom ?? 'Administration système' }}</td><td>@if (user.role === 'ADMIN') { <span class="account-status">ADMIN</span> } @else { <select aria-label="Rôle du compte" [value]="draftFor(user).role" (change)="setRole(user.id, $any($event.target).value)"><option value="EMPLOYE">Employé</option><option value="CHEF_EQUIPE">Chef d’équipe</option><option value="PDG">PDG</option></select> }</td><td><select aria-label="Statut du compte" [value]="draftFor(user).status" (change)="setStatus(user.id, $any($event.target).value)"><option value="EN_ATTENTE">En attente</option><option value="ACTIF">Actif</option><option value="SUSPENDU">Suspendu</option></select></td><td><button class="table-action" type="button" [disabled]="savingUserId() === user.id || !hasChanges(user)" (click)="saveUser(user)">{{ savingUserId() === user.id ? '…' : 'Enregistrer' }}</button></td></tr> }
              @empty { <tr><td colspan="5" class="empty-state">Aucun compte utilisateur.</td></tr> }
            </tbody></table></div>
          }
        </section>
      </div>
      <footer class="admin-footer"><span>VECTRA CORE / SYSTEM CONTROL</span><span>Les PDG gèrent les accès de leur entreprise.</span></footer>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .admin-page { background: #f4f6fb; }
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

  pendingCount(): number {
    return this.users().filter((user) => user.status === 'EN_ATTENTE').length;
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
