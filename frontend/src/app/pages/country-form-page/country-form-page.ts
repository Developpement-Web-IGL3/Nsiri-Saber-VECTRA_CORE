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
import { CountryService } from '../../core/countries/country.service';
import { CountryInput } from '../../core/countries/country.models';
import { DirtyFormPage } from '../../core/auth/unsaved-changes.guard';
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-country-form-page',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
=======

@Component({
  selector: 'app-country-form-page',
  imports: [ReactiveFormsModule, RouterLink],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './country-form-page.html',
  styleUrl: './country-form-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountryFormPage implements OnInit, DirtyFormPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly countries = inject(CountryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
<<<<<<< HEAD
      window.confirm(
        this.i18n.translate('Vos modifications ne sont pas enregistrées. Quitter cette page ?'),
      )
=======
      window.confirm('Vos modifications ne sont pas enregistrées. Quitter cette page ?')
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
