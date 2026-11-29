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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CountryService } from '../core/countries/country.service';
import { CountryInput } from '../core/countries/country.models';
import { DirtyFormPage } from '../core/auth/unsaved-changes.guard';

@Component({
  selector: 'app-country-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="mx-auto max-w-3xl text-slate-100">
      <a
        routerLink="/pays"
        class="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-200"
        ><span aria-hidden="true">←</span> Retour aux pays</a
      >
      <header class="mt-6 border-b border-slate-800 pb-6">
        <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
          CONFIGURATION · TERRITOIRE
        </p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight">
          {{ editing() ? 'Modifier le pays' : 'Ajouter un pays' }}
        </h1>
        <p class="mt-2 text-sm leading-6 text-slate-400">
          {{
            editing()
              ? 'Mettez à jour les paramètres et le responsable régional.'
              : 'Renseignez les paramètres douaniers et le responsable de zone.'
          }}
        </p>
      </header>
      @if (loading()) {
        <div
          class="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400"
        >
          Chargement du pays…
        </div>
      } @else {
        @if (error()) {
          <div
            class="mt-5 rounded-xl border border-rose-900 bg-rose-950/50 px-4 py-3 text-sm text-rose-200"
            role="alert"
          >
            {{ error() }}
          </div>
        }
        <form [formGroup]="form" (ngSubmit)="save()" class="mt-6 space-y-6" novalidate>
          <section class="rounded-2xl border border-slate-800 bg-slate-900/45 p-5 sm:p-7">
            <div class="mb-5 flex items-center gap-3">
              <span
                class="grid size-9 place-items-center rounded-xl border border-cyan-900 bg-cyan-950/50 font-mono text-xs text-cyan-200"
                >01</span
              >
              <div>
                <h2 class="font-semibold">Identification</h2>
                <p class="text-xs text-slate-500">Nom du territoire et code international</p>
              </div>
            </div>
            <div class="grid gap-5 sm:grid-cols-[1fr_10rem]">
              <label class="block text-sm font-medium text-slate-300"
                >Nom du pays<input
                  formControlName="nomPays"
                  class="field"
                  placeholder="Ex. Tunisie"
                  maxlength="100"
              /></label>
              <label class="block text-sm font-medium text-slate-300"
                >Code ISO<input
                  formControlName="codeIso"
                  class="field font-mono uppercase"
                  placeholder="TN"
                  maxlength="2"
                  autocapitalize="characters"
                /><span class="mt-1.5 block text-xs text-slate-500">2 lettres · ex. TN</span></label
              >
            </div>
          </section>
          <section class="rounded-2xl border border-slate-800 bg-slate-900/45 p-5 sm:p-7">
            <div class="mb-5 flex items-center gap-3">
              <span
                class="grid size-9 place-items-center rounded-xl border border-amber-900/60 bg-amber-950/30 font-mono text-xs text-amber-200"
                >02</span
              >
              <div>
                <h2 class="font-semibold">Cadre douanier</h2>
                <p class="text-xs text-slate-500">Fiscalité et budget d’infrastructure</p>
              </div>
            </div>
            <div class="grid gap-5 sm:grid-cols-2">
              <label class="block text-sm font-medium text-slate-300"
                >Taxe douanière<input
                  formControlName="taxeDouanierePourcentage"
                  class="field"
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  placeholder="0"
                /><span class="mt-1.5 block text-xs text-slate-500"
                  >Pourcentage, de 0 à 100</span
                ></label
              >
              <label class="block text-sm font-medium text-slate-300"
                >Budget infrastructure<input
                  formControlName="budgetInfrastructure"
                  class="field"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="0"
                /><span class="mt-1.5 block text-xs text-slate-500"
                  >Montant positif, sans unité imposée</span
                ></label
              >
            </div>
          </section>
          <section class="rounded-2xl border border-slate-800 bg-slate-900/45 p-5 sm:p-7">
            <div class="mb-5 flex items-center gap-3">
              <span
                class="grid size-9 place-items-center rounded-xl border border-slate-700 bg-slate-950 font-mono text-xs text-slate-300"
                >03</span
              >
              <div>
                <h2 class="font-semibold">Direction de zone</h2>
                <p class="text-xs text-slate-500">Contact responsable de ce territoire</p>
              </div>
            </div>
            <label class="block text-sm font-medium text-slate-300"
              >Directeur / directrice de zone<input
                formControlName="directeurZone"
                class="field"
                placeholder="Nom complet"
                maxlength="120"
            /></label>
          </section>
          <footer
            class="flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-5"
          >
            <a
              routerLink="/pays"
              class="rounded-xl px-4 py-2.5 text-sm text-slate-400 hover:text-white"
              >Annuler</a
            ><button type="submit" class="primary" [disabled]="saving()">
              {{
                saving()
                  ? 'Enregistrement…'
                  : editing()
                    ? 'Enregistrer les changements'
                    : 'Créer le pays'
              }}
            </button>
          </footer>
        </form>
      }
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
        margin-top: 0.55rem;
        border: 1px solid #dfe4ea;
        border-radius: 0.75rem;
        background: #ffffff;
        padding: 0.78rem 0.9rem;
        color: #26354b;
        outline: none;
      }
      .field:focus {
        border-color: #7483dc;
        box-shadow: 0 0 0 3px rgb(83 102 214 / 0.12);
      }
      .field::placeholder {
        color: #8490a2;
      }
      .primary {
        border-radius: 0.75rem;
        background: #dfe4ff;
        padding: 0.78rem 1.1rem;
        color: #414a83;
        font-size: 0.875rem;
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
export class CountryFormPage implements OnInit, DirtyFormPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly countries = inject(CountryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly editing = signal(false);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  private countryId: number | null = null;
  readonly form = this.fb.nonNullable.group({
    nomPays: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    codeIso: ['', [Validators.required, Validators.pattern(/^[A-Za-z]{2}$/)]],
    taxeDouanierePourcentage: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    directeurZone: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    budgetInfrastructure: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('paysId');
    if (!rawId) return;
    this.countryId = Number(rawId);
    this.editing.set(true);
    this.loading.set(true);
    this.countries
      .get(this.countryId)
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (country) => {
          this.form.patchValue({
            nomPays: country.nomPays,
            codeIso: country.codeIso,
            taxeDouanierePourcentage: Number(country.taxeDouanierePourcentage),
            directeurZone: country.directeurZone,
            budgetInfrastructure: Number(country.budgetInfrastructure),
          });
          this.form.markAsPristine();
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  canLeave(): boolean {
    return (
      !this.form.dirty ||
      window.confirm('Vos modifications ne sont pas enregistrées. Quitter cette page ?')
    );
  }

  save(): void {
    this.error.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set(
        'Vérifiez les champs : nom, code ISO, taxe entre 0 et 100, responsable et budget positif.',
      );
      return;
    }
    const raw = this.form.getRawValue();
    const payload: CountryInput = {
      ...raw,
      nomPays: raw.nomPays.trim(),
      codeIso: raw.codeIso.trim().toUpperCase(),
      directeurZone: raw.directeurZone.trim(),
      taxeDouanierePourcentage: Number(raw.taxeDouanierePourcentage),
      budgetInfrastructure: Number(raw.budgetInfrastructure),
    };
    this.saving.set(true);
    const request =
      this.countryId === null
        ? this.countries.create(payload)
        : this.countries.update(this.countryId, payload);
    request
      .pipe(finalize(() => this.saving.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.form.markAsPristine();
          void this.router.navigateByUrl('/pays');
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
