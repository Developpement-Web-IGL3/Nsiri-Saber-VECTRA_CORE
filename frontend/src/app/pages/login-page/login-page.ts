import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef, ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { SignupCompany, UserRole } from '../../core/auth/auth.models';
<<<<<<< HEAD
import { fieldsMatchValidator } from '../../core/auth/form-validators';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, TranslatePipe],
=======

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  readonly registering = signal(false);
  readonly showPassword = signal(false);
  readonly loading = signal(false);
  readonly registered = signal(false);
  readonly registeredStatus = signal<'EN_ATTENTE' | 'ACTIF' | null>(null);
  readonly loadingCompanies = signal(false);
  readonly error = signal('');
  readonly companies = signal<SignupCompany[]>([]);
  readonly points = [
    { x: 99, y: 412, label: 'CASABLANCA' },
    { x: 220, y: 330, label: 'MADRID' },
    { x: 232, y: 180, label: 'ROTTERDAM' },
    { x: 353, y: 366, label: 'TUNIS' },
    { x: 383, y: 210, label: 'MILAN' },
    { x: 460, y: 250, label: 'ISTANBUL' },
    { x: 602, y: 280, label: 'DUBAI' },
    { x: 558, y: 480, label: 'MUMBAI' },
    { x: 674, y: 155, label: 'SINGAPORE' },
  ];

  readonly loginForm = this.fb.nonNullable.group({
    identifier: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.maxLength(200)]],
  });
<<<<<<< HEAD
  readonly registerForm = this.fb.nonNullable.group(
    {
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
      confirmPassword: ['', Validators.required],
    },
    { validators: [fieldsMatchValidator('password', 'confirmPassword')] },
  );
=======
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
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18

  setMode(register: boolean): void {
    this.registering.set(register);
    this.error.set('');
    this.registered.set(false);
    this.registeredStatus.set(null);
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
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid) {
      this.error.set('Complétez les champs avec des valeurs valides.');
      return;
    }
    const value = this.registerForm.getRawValue();
    this.loading.set(true);
    this.auth
<<<<<<< HEAD
      .register({
        nomComplet: value.nomComplet,
        username: value.username,
        email: value.email,
        password: value.password,
        role: value.role,
        companyId: Number(value.companyId),
      })
=======
      .register({ ...value, companyId: Number(value.companyId) })
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          if (result.token)
            void this.router.navigateByUrl(result.user.role === 'ADMIN' ? '/admin' : '/overview');
          else {
            this.registeredStatus.set(result.user.status === 'ACTIF' ? 'ACTIF' : 'EN_ATTENTE');
            this.registered.set(true);
          }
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
