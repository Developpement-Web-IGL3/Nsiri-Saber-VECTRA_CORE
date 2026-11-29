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
    <main class="login-page">
      @if (error()) { <p class="auth-error" role="alert">{{ error() }}</p> }
      <section class="login-panel">
        <a class="brand login-brand" href="/login"><span class="brand-mark">V</span><span><strong>VECTRA</strong><small>CORE · LOGISTICS OS</small></span></a>
        <div class="login-content" [class.registering]="registering()">
          <p class="eyebrow">{{ registering() ? 'REJOINDRE UNE ORGANISATION' : 'VOTRE RÉSEAU, EN TEMPS RÉEL' }}</p>
          <h1>{{ registering() ? 'Un même cap. Toute votre équipe.' : 'Le mouvement en perspective.' }}</h1>
          <p class="login-intro">{{ registering() ? 'Créez votre identité professionnelle et demandez l’accès à votre entreprise.' : 'Opérations, ressources et échanges de votre entreprise dans un seul espace.' }}</p>
          <div class="auth-tabs" role="tablist" aria-label="Connexion ou inscription">
            <button type="button" role="tab" [attr.aria-selected]="!registering()" [class.selected]="!registering()" (click)="setMode(false)">Connexion</button>
            <button type="button" role="tab" [attr.aria-selected]="registering()" [class.selected]="registering()" (click)="setMode(true)">Créer un compte</button>
          </div>
          @if (!registering()) {
            <form [formGroup]="loginForm" (ngSubmit)="submitLogin()" class="login-form" [attr.aria-busy]="loading()">
              <label for="identifier">Nom d’utilisateur ou e-mail</label>
              <input id="identifier" formControlName="identifier" autocomplete="username" placeholder="admin ou nom@entreprise.com" required>
              <label for="login-password">Mot de passe</label>
              <div class="password-field"><input id="login-password" [type]="showPassword() ? 'text' : 'password'" formControlName="password" autocomplete="current-password" placeholder="Votre mot de passe" required><button type="button" (click)="showPassword.update(v => !v)" [attr.aria-label]="showPassword() ? 'Masquer le mot de passe' : 'Afficher le mot de passe'">{{ showPassword() ? 'Masquer' : 'Afficher' }}</button></div>
              <button class="button button-primary login-submit" type="submit" [disabled]="loginForm.invalid || loading()"><span>{{ loading() ? 'Connexion…' : 'Entrer dans mon espace' }}</span>@if (loading()) { <span class="login-spinner" role="status" aria-label="Connexion en cours"></span> } @else { <span aria-hidden="true">→</span> }</button>
            </form>
            <div class="demo-note"><span class="demo-dot"></span><span><strong>Compte administrateur local</strong><small>Utilisez le compte système créé par seed et les identifiants configurés dans le fichier .env local.</small></span></div>
          } @else if (registered()) {
            @if (registeredStatus() === 'ACTIF') {
              <div class="registration-success" role="status"><span aria-hidden="true">✓</span><div><strong>Compte PDG actif</strong><p>Le premier PDG de l’entreprise peut se connecter sans attendre une autorisation.</p><button type="button" class="text-link" (click)="setMode(false)">Se connecter</button></div></div>
            } @else {
              <div class="registration-success" role="status"><span aria-hidden="true">✓</span><div><strong>Demande envoyée</strong><p>Le PDG de l’entreprise doit autoriser votre compte. Vous pourrez ensuite vous connecter ici.</p><button type="button" class="text-link" (click)="setMode(false)">Retour à la connexion</button></div></div>
            }
          } @else {
            <form [formGroup]="registerForm" (ngSubmit)="submitRegistration()" class="login-form register-form" [attr.aria-busy]="loading()">
              <label for="full-name">Nom complet</label><input id="full-name" formControlName="nomComplet" autocomplete="name" placeholder="Prénom et nom" required>
              <label for="username">Nom d’utilisateur</label><input id="username" formControlName="username" autocomplete="username" placeholder="prenom.nom" required>
              <fieldset class="role-options"><legend>Je rejoins l’entreprise en tant que</legend><div class="role-choice-grid">
                <label class="role-choice" [class.selected]="registerForm.controls.role.value === 'PDG'"><input type="radio" formControlName="role" value="PDG"><span class="role-choice-mark">↗</span><span><strong>PDG</strong><small>Direction générale</small></span></label>
                <label class="role-choice" [class.selected]="registerForm.controls.role.value === 'CHEF_EQUIPE'"><input type="radio" formControlName="role" value="CHEF_EQUIPE"><span class="role-choice-mark">⌘</span><span><strong>Chef de projet</strong><small>Pilotage d’équipe</small></span></label>
                <label class="role-choice" [class.selected]="registerForm.controls.role.value === 'EMPLOYE'"><input type="radio" formControlName="role" value="EMPLOYE"><span class="role-choice-mark">○</span><span><strong>Employé</strong><small>Collaborateur</small></span></label>
              </div></fieldset>
              <label for="register-email">E-mail professionnel</label><input id="register-email" type="email" formControlName="email" autocomplete="email" placeholder="nom@entreprise.com" required>
              <label for="company">Entreprise</label><select id="company" formControlName="companyId" required><option value="">Choisir une entreprise</option>@for (company of companies(); track company.id) { <option [value]="company.id">{{ company.nom }}</option> }</select>
              @if (!companies().length && !loadingCompanies()) { <small class="field-error">Aucune entreprise disponible. Contactez l’administrateur système.</small> }
              <label for="register-password">Mot de passe <span class="label-hint">10 caractères minimum</span></label><input id="register-password" type="password" formControlName="password" autocomplete="new-password" placeholder="Créer un mot de passe" required>
              <button class="button button-primary login-submit" type="submit" [disabled]="registerForm.invalid || loading() || !companies().length"><span>{{ loading() ? 'Envoi…' : 'Demander un accès' }}</span>@if (loading()) { <span class="login-spinner" role="status" aria-label="Envoi en cours"></span> } @else { <span aria-hidden="true">→</span> }</button>
            </form>
          }
        </div>
        <footer class="login-footer"><span>© 2026 VECTRA-CORE</span><span>Un espace privé pour chaque entreprise</span></footer>
      </section>
      <aside class="login-visual" aria-label="Réseau logistique connecté">
        <div class="visual-grid"></div><div class="visual-copy"><span class="eyebrow">GLOBAL OPERATIONS INTELLIGENCE</span><h2>Une chaîne.<br>Une vision.</h2><p>Les ressources, les opérations et les équipes enfin reliées.</p></div>
        <svg class="network-map" viewBox="0 0 760 620" role="img" aria-label="Réseau de hubs animés">
          <path class="route-line route-flow" d="M99 412 220 330 353 366 460 250 602 280 674 155M220 330l12-150 151 50 77 20M353 366l34 153 171-39 44-200M460 250l-77-20-30 136" />
          <path class="route-line route-dashed" d="M99 412 232 180 602 280 674 155 558 480 353 366 460 250" />
          @for (point of points; track point.label) { <g class="map-hub" [attr.transform]="'translate(' + point.x + ' ' + point.y + ')'" ><circle class="hub-halo" r="18"/><circle class="hub-dot" r="5"/><text x="13" y="4">{{ point.label }}</text></g> }
        </svg>
        <div class="visual-caption"><span>NETWORK COVERAGE</span><strong>EUROPE · MENA · APAC</strong><span class="caption-rule"></span><span>VECTRA / 01</span></div>
      </aside>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly registering = signal(false);
  readonly showPassword = signal(false);
  readonly loading = signal(false);
  readonly registered = signal(false);
  readonly registeredStatus = signal<'EN_ATTENTE' | 'ACTIF' | null>(null);
  readonly loadingCompanies = signal(false);
  readonly error = signal('');
  readonly companies = signal<SignupCompany[]>([]);
  readonly points = [
    { x: 99, y: 412, label: 'CASABLANCA' }, { x: 220, y: 330, label: 'MADRID' },
    { x: 232, y: 180, label: 'ROTTERDAM' }, { x: 353, y: 366, label: 'TUNIS' },
    { x: 383, y: 210, label: 'MILAN' }, { x: 460, y: 250, label: 'ISTANBUL' },
    { x: 602, y: 280, label: 'DUBAI' }, { x: 558, y: 480, label: 'MUMBAI' },
    { x: 674, y: 155, label: 'SINGAPORE' },
  ];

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
      .register({ ...value, companyId: Number(value.companyId) })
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
