import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef, ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { SignupCompany, UserRole } from '../core/auth/auth.models';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  template: `
    <main class="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:px-8">
      <div
        class="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-12 lg:grid-cols-[1fr_0.9fr]"
      >
        <section class="hidden lg:block">
          <p class="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">VECTRA CORE</p>
          <h1 class="mt-6 max-w-xl text-5xl font-semibold leading-tight tracking-tight">
            Le pilotage de vos opérations, au même endroit.
          </h1>
          <p class="mt-6 max-w-lg text-lg leading-8 text-slate-400">
            Connectez-vous à votre espace d’entreprise ou demandez un accès à votre équipe.
          </p>
          <div class="mt-12 flex items-center gap-3 text-sm text-slate-500">
            <span class="h-px w-10 bg-cyan-400"></span> Espace logistique sécurisé
          </div>
        </section>

        <section
          class="mx-auto w-full max-w-xl rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-black/30 sm:p-9"
        >
          <div class="mb-8">
            <p class="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300 lg:hidden">
              VECTRA CORE
            </p>
            <h2 class="mt-2 text-3xl font-semibold">
              {{ registering() ? 'Créer un accès' : 'Bon retour' }}
            </h2>
            <p class="mt-2 text-slate-400">
              {{
                registering()
                  ? 'Les nouveaux accès sont vérifiés par votre entreprise.'
                  : 'Connectez-vous à votre espace de travail.'
              }}
            </p>
          </div>

          <div
            class="mb-7 grid grid-cols-2 rounded-xl bg-slate-950 p-1"
            role="tablist"
            aria-label="Type de formulaire"
          >
            <button
              type="button"
              class="rounded-lg px-3 py-2.5 text-sm font-medium transition"
              [class.bg-slate-800]="!registering()"
              [class.text-white]="!registering()"
              [class.text-slate-400]="registering()"
              (click)="setMode(false)"
              role="tab"
              [attr.aria-selected]="!registering()"
            >
              Connexion
            </button>
            <button
              type="button"
              class="rounded-lg px-3 py-2.5 text-sm font-medium transition"
              [class.bg-slate-800]="registering()"
              [class.text-white]="registering()"
              [class.text-slate-400]="!registering()"
              (click)="setMode(true)"
              role="tab"
              [attr.aria-selected]="registering()"
            >
              Inscription
            </button>
          </div>

          @if (message()) {
            <div
              class="mb-5 rounded-xl border border-emerald-900 bg-emerald-950/60 px-4 py-3 text-sm text-emerald-200"
              role="status"
            >
              {{ message() }}
            </div>
          }
          @if (error()) {
            <div
              class="mb-5 rounded-xl border border-rose-900 bg-rose-950/60 px-4 py-3 text-sm text-rose-200"
              role="alert"
            >
              {{ error() }}
            </div>
          }

          @if (registering()) {
            <form
              [formGroup]="registerForm"
              (ngSubmit)="submitRegistration()"
              class="space-y-4"
              novalidate
            >
              <label class="block text-sm font-medium text-slate-300"
                >Nom complet
                <input
                  formControlName="nomComplet"
                  autocomplete="name"
                  class="field"
                  placeholder="Amine Ben Ali"
                />
              </label>
              <div class="grid gap-4 sm:grid-cols-2">
                <label class="block text-sm font-medium text-slate-300"
                  >Nom d’utilisateur
                  <input
                    formControlName="username"
                    autocomplete="username"
                    class="field"
                    placeholder="amine.benali"
                  />
                </label>
                <label class="block text-sm font-medium text-slate-300"
                  >Rôle demandé
                  <select formControlName="role" class="field">
                    <option value="EMPLOYE">Employé</option>
                    <option value="CHEF_EQUIPE">Chef d’équipe</option>
                    <option value="PDG">PDG</option>
                  </select>
                </label>
              </div>
              <label class="block text-sm font-medium text-slate-300"
                >Adresse e-mail
                <input
                  formControlName="email"
                  type="email"
                  autocomplete="email"
                  class="field"
                  placeholder="nom@entreprise.tn"
                />
              </label>
              <label class="block text-sm font-medium text-slate-300"
                >Entreprise
                <select formControlName="companyId" class="field">
                  <option value="">Choisir une entreprise</option>
                  @for (company of companies(); track company.id) {
                    <option [value]="company.id">{{ company.nom }}</option>
                  }
                </select>
              </label>
              @if (companies().length === 0 && !loadingCompanies()) {
                <p class="text-sm text-amber-300">
                  Aucune entreprise disponible pour l’inscription.
                </p>
              }
              <label class="block text-sm font-medium text-slate-300"
                >Mot de passe
                <input
                  formControlName="password"
                  type="password"
                  autocomplete="new-password"
                  class="field"
                  placeholder="10 caractères minimum"
                />
              </label>
              <button
                class="primary"
                type="submit"
                [disabled]="loading() || companies().length === 0"
              >
                {{ loading() ? 'Envoi…' : 'Demander un accès' }}
              </button>
            </form>
          } @else {
            <form [formGroup]="loginForm" (ngSubmit)="submitLogin()" class="space-y-4" novalidate>
              <label class="block text-sm font-medium text-slate-300"
                >E-mail ou nom d’utilisateur
                <input
                  formControlName="identifier"
                  autocomplete="username"
                  class="field"
                  placeholder="nom@entreprise.tn"
                />
              </label>
              <label class="block text-sm font-medium text-slate-300"
                >Mot de passe
                <input
                  formControlName="password"
                  type="password"
                  autocomplete="current-password"
                  class="field"
                  placeholder="Votre mot de passe"
                />
              </label>
              <button class="primary" type="submit" [disabled]="loading()">
                {{ loading() ? 'Connexion…' : 'Se connecter' }}
              </button>
            </form>
          }
          <p class="mt-7 text-center text-sm text-slate-500">
            Les accès en attente doivent être activés par un administrateur de l’entreprise.
          </p>
        </section>
      </div>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .field {
        display: block;
        width: 100%;
        margin-top: 0.5rem;
        border: 1px solid #334155;
        border-radius: 0.75rem;
        background: #020617;
        padding: 0.75rem 0.875rem;
        color: #f1f5f9;
        outline: none;
      }
      .field:focus {
        border-color: #22d3ee;
        box-shadow: 0 0 0 3px rgb(34 211 238 / 0.12);
      }
      .field::placeholder {
        color: #64748b;
      }
      .primary {
        width: 100%;
        margin-top: 0.5rem;
        border-radius: 0.75rem;
        background: #0891b2;
        padding: 0.8rem 1rem;
        color: white;
        font-weight: 600;
        transition: background 0.15s;
      }
      .primary:hover:not(:disabled) {
        background: #06b6d4;
      }
      .primary:disabled {
        cursor: not-allowed;
        opacity: 0.55;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly registering = signal(false);
  readonly loading = signal(false);
  readonly loadingCompanies = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly companies = signal<SignupCompany[]>([]);

  readonly loginForm = this.fb.nonNullable.group({
    identifier: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.maxLength(200)]],
  });
  readonly registerForm = this.fb.nonNullable.group({
    nomComplet: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    username: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(40),
        Validators.pattern(/^[A-Za-z0-9._-]+$/),
      ],
    ],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    role: ['EMPLOYE' as Exclude<UserRole, 'ADMIN'>, Validators.required],
    companyId: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
  });

  setMode(register: boolean): void {
    this.registering.set(register);
    this.error.set('');
    this.message.set('');
    if (register && this.companies().length === 0) {
      this.loadingCompanies.set(true);
      this.auth
        .companies()
        .pipe(finalize(() => this.loadingCompanies.set(false)))
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (companies) => this.companies.set(companies),
          error: (error: Error) => this.error.set(error.message),
        });
    }
  }

  submitLogin(): void {
    this.error.set('');
    this.message.set('');
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) {
      this.error.set('Vérifiez votre identifiant et votre mot de passe.');
      return;
    }
    this.loading.set(true);
    this.auth
      .login(this.loginForm.controls.identifier.value, this.loginForm.controls.password.value)
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (session) => {
          const fallback = session.user.role === 'ADMIN' ? '/admin' : '/overview';
          void this.router.navigateByUrl(
            safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'), fallback),
          );
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  submitRegistration(): void {
    this.error.set('');
    this.message.set('');
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid) {
      this.error.set('Complétez les champs avec des valeurs valides.');
      return;
    }
    const value = this.registerForm.getRawValue();
    this.loading.set(true);
    this.auth
      .register({ ...value, companyId: Number(value.companyId) })
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          if (result.token)
            void this.router.navigateByUrl(result.user.role === 'ADMIN' ? '/admin' : '/overview');
          else
            this.message.set(
              'Votre demande est enregistrée. Vous pourrez vous connecter après activation de votre compte.',
            );
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }
}

export function safeReturnUrl(returnUrl: string | null, fallback: string): string {
  if (
    !returnUrl ||
    !returnUrl.startsWith('/') ||
    returnUrl.startsWith('//') ||
    returnUrl.includes('\\')
  ) {
    return fallback;
  }
  return returnUrl;
}
