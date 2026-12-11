import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef, ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { SignupCompany, UserRole } from '../../core/auth/auth.models';
import { fieldsMatchValidator } from '../../core/auth/form-validators';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

type RegistrationField =
  'nomComplet' | 'username' | 'email' | 'companyId' | 'password' | 'confirmPassword';

interface RegistrationFieldError {
  message: string;
  params?: Record<string, string | number>;
}

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, TranslatePipe],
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
  readonly i18n = inject(LanguageService);
  readonly registering = signal(false);
  readonly registrationSubmitted = signal(false);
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

  setMode(register: boolean): void {
    this.registering.set(register);
    this.registrationSubmitted.set(false);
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
    this.registrationSubmitted.set(true);
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid) return;
    const value = this.registerForm.getRawValue();
    this.loading.set(true);
    this.auth
      .register({
        nomComplet: value.nomComplet,
        username: value.username,
        email: value.email,
        password: value.password,
        role: value.role,
        companyId: Number(value.companyId),
      })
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

  registrationFieldError(field: RegistrationField): RegistrationFieldError | null {
    const control = this.registerForm.controls[field];
    if (!this.registrationSubmitted() && !control.touched) return null;

    if (control.hasError('required')) return { message: 'Ce champ est obligatoire.' };
    if (field === 'email' && control.hasError('email'))
      return { message: 'Saisissez une adresse e-mail valide.' };
    if (field === 'username' && control.hasError('pattern'))
      return {
        message: 'Utilisez uniquement des lettres, chiffres, points, tirets ou soulignés.',
      };
    if (control.hasError('minlength')) {
      const minimum = control.getError('minlength').requiredLength;
      return { message: 'Saisissez au moins {count} caractères.', params: { count: minimum } };
    }
    if (control.hasError('maxlength')) {
      const maximum = control.getError('maxlength').requiredLength;
      return { message: 'Saisissez au maximum {count} caractères.', params: { count: maximum } };
    }
    if (field === 'confirmPassword' && this.registerForm.hasError('fieldsMismatch'))
      return { message: 'Les mots de passe ne correspondent pas.' };

    return null;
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
