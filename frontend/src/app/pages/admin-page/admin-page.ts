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
import { AdminService } from '../../core/admin/admin.service';
import {
  AdminCompany,
  AdminUser,
  EditableUserRole,
  UserDraft,
} from '../../core/admin/admin.models';
import { AuthService } from '../../core/auth/auth.service';
import { UserStatus } from '../../core/auth/auth.models';
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-admin-page',
  imports: [ReactiveFormsModule, DecimalPipe, TranslatePipe],
=======

@Component({
  selector: 'app-admin-page',
  imports: [ReactiveFormsModule, DecimalPipe],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './admin-page.html',
  styleUrl: './admin-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly admin = inject(AdminService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
<<<<<<< HEAD
          this.success.set(this.i18n.translate('{name} a été créée.', { name: company.nom }));
=======
          this.success.set(`${company.nom} a été créée.`);
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
<<<<<<< HEAD
          this.success.set(
            this.i18n.translate('Le compte de {name} a été mis à jour.', {
              name: updated.nomComplet,
            }),
          );
=======
          this.success.set(`Le compte de ${updated.nomComplet} a été mis à jour.`);
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
