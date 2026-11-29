import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Resource, ResourceInput, ResourceStatus } from '../core/resources/resource.models';
import { ResourceService } from '../core/resources/resource.service';

@Component({
  selector: 'app-resources-page',
  imports: [DecimalPipe, ReactiveFormsModule],
  template: `
    <main class="min-h-[70vh] text-slate-100">
      <header class="flex flex-wrap items-end justify-between gap-5 border-b border-slate-800 pb-6">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
            EXPLOITATION · INVENTAIRE
          </p>
          <h1 class="mt-2 text-3xl font-semibold tracking-tight">Ressources de l’entreprise</h1>
          <p class="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Consultez et gérez l’inventaire partagé de votre entreprise.
          </p>
        </div>
        <button
          type="button"
          class="min-h-11 rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          (click)="openCreate()"
        >
          Ajouter une ressource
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
      @if (notice()) {
        <div
          class="mt-5 rounded-xl border border-emerald-900 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200"
          role="status"
        >
          {{ notice() }}
        </div>
      }

      @if (editorOpen()) {
        <section
          class="mt-6 rounded-2xl border border-cyan-900/70 bg-slate-900/65 p-5 sm:p-7"
          aria-labelledby="resource-form-heading"
        >
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[.16em] text-cyan-300">
                FICHE RESSOURCE
              </p>
              <h2 id="resource-form-heading" class="mt-2 text-xl font-semibold">
                {{ editingId() === null ? 'Ajouter à l’inventaire' : 'Modifier la ressource' }}
              </h2>
            </div>
            <button
              type="button"
              class="min-h-10 rounded-lg px-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
              (click)="cancelEdit()"
            >
              Fermer
            </button>
          </div>

          <form
            class="mt-6 grid gap-5 sm:grid-cols-2"
            [formGroup]="form"
            (ngSubmit)="save()"
            novalidate
          >
            <label class="block text-sm font-medium text-slate-300"
              >Nom<span class="text-rose-300" aria-hidden="true"> *</span>
              <input formControlName="nom" class="field" maxlength="120" autocomplete="off" />
              @if (form.controls.nom.touched && form.controls.nom.invalid) {
                <span class="mt-1 block text-xs text-rose-300"
                  >Saisissez un nom de 2 à 120 caractères.</span
                >
              }
            </label>
            <label class="block text-sm font-medium text-slate-300"
              >Catégorie<span class="text-rose-300" aria-hidden="true"> *</span>
              <input formControlName="categorie" class="field" maxlength="60" autocomplete="off" />
              @if (form.controls.categorie.touched && form.controls.categorie.invalid) {
                <span class="mt-1 block text-xs text-rose-300"
                  >Saisissez une catégorie de 2 à 60 caractères.</span
                >
              }
            </label>
            <label class="block text-sm font-medium text-slate-300 sm:col-span-2"
              >Description
              <textarea
                formControlName="description"
                class="field min-h-24 resize-y"
                maxlength="1000"
              ></textarea>
            </label>
            <label class="block text-sm font-medium text-slate-300"
              >Quantité
              <input
                formControlName="quantite"
                class="field"
                type="number"
                min="0"
                max="1000000"
                step="1"
              />
              @if (form.controls.quantite.touched && form.controls.quantite.invalid) {
                <span class="mt-1 block text-xs text-rose-300"
                  >Entrez un entier entre 0 et 1 000 000.</span
                >
              }
            </label>
            <label class="block text-sm font-medium text-slate-300"
              >Unité
              <input formControlName="unite" class="field" maxlength="24" />
              @if (form.controls.unite.touched && form.controls.unite.invalid) {
                <span class="mt-1 block text-xs text-rose-300"
                  >L’unité doit contenir entre 1 et 24 caractères.</span
                >
              }
            </label>
            <label class="block text-sm font-medium text-slate-300"
              >Emplacement
              <input formControlName="emplacement" class="field" maxlength="120" />
            </label>
            <label class="block text-sm font-medium text-slate-300"
              >Statut
              <select formControlName="statut" class="field">
                <option value="DISPONIBLE">Disponible</option>
                <option value="UTILISEE">Utilisée</option>
                <option value="MAINTENANCE">Maintenance</option>
              </select>
            </label>
            <footer
              class="flex flex-wrap justify-end gap-3 border-t border-slate-800 pt-5 sm:col-span-2"
            >
              <button
                type="button"
                class="min-h-11 rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:border-slate-500 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-300"
                (click)="cancelEdit()"
              >
                Annuler
              </button>
              <button
                type="submit"
                class="min-h-11 rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                [disabled]="saving()"
              >
                {{
                  saving()
                    ? 'Enregistrement…'
                    : editingId() === null
                      ? 'Ajouter la ressource'
                      : 'Enregistrer les changements'
                }}
              </button>
            </footer>
          </form>
        </section>
      }

      <section
        class="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
        aria-label="Filtres d’inventaire"
      >
        <label class="block text-sm font-medium text-slate-300"
          >Rechercher dans l’inventaire
          <input
            class="field"
            type="search"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
            placeholder="Nom, catégorie, lieu ou description"
          />
        </label>
        <p class="pb-2 text-sm text-slate-500">
          <span class="font-semibold text-slate-200">{{ filteredResources().length }}</span> /
          {{ resources().length }} ressource(s)
        </p>
      </section>

      @if (loading()) {
        <div
          class="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 px-6 py-14 text-center text-sm text-slate-400"
          role="status"
        >
          Chargement de l’inventaire…
        </div>
      } @else if (!resources().length) {
        <section
          class="mt-6 rounded-2xl border border-dashed border-slate-700 bg-slate-900/30 px-6 py-14 text-center"
        >
          <div
            class="mx-auto grid size-12 place-items-center rounded-2xl border border-cyan-900 bg-cyan-950/50 font-mono text-sm text-cyan-200"
            aria-hidden="true"
          >
            R
          </div>
          <h2 class="mt-4 text-lg font-semibold">Aucune ressource enregistrée</h2>
          <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            Ajoutez le premier équipement ou consommable de l’inventaire partagé.
          </p>
          <button
            type="button"
            class="mt-5 min-h-11 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium hover:border-cyan-700 hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
            (click)="openCreate()"
          >
            Ajouter une ressource
          </button>
        </section>
      } @else if (!filteredResources().length) {
        <p
          class="mt-6 rounded-2xl border border-slate-800 bg-slate-900/30 px-6 py-12 text-center text-sm text-slate-400"
        >
          Aucune ressource ne correspond à « {{ query() }} ».
        </p>
      } @else {
        <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          @for (resource of filteredResources(); track resource.id) {
            <article
              class="flex min-w-0 flex-col rounded-2xl border border-slate-800 bg-slate-900/45 p-5"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="text-[11px] font-semibold uppercase tracking-[.16em] text-cyan-300">
                    {{ resource.categorie }}
                  </p>
                  <h2 class="mt-2 break-words text-lg font-semibold">{{ resource.nom }}</h2>
                </div>
                <span
                  class="shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium"
                  [class]="statusClass(resource.statut)"
                  >{{ statusLabel(resource.statut) }}</span
                >
              </div>
              @if (resource.description) {
                <p class="mt-3 break-words text-sm leading-6 text-slate-400">
                  {{ resource.description }}
                </p>
              }
              <dl class="mt-5 grid grid-cols-2 gap-3 border-t border-slate-800 pt-4 text-sm">
                <div>
                  <dt class="text-xs text-slate-500">Quantité</dt>
                  <dd class="mt-1 font-medium tabular-nums">
                    {{ resource.quantite | number }}
                    <span class="font-normal text-slate-400">{{ resource.unite }}</span>
                  </dd>
                </div>
                <div>
                  <dt class="text-xs text-slate-500">Emplacement</dt>
                  <dd class="mt-1 break-words font-medium">
                    {{ resource.emplacement || 'Non renseigné' }}
                  </dd>
                </div>
              </dl>
              <footer class="mt-auto flex justify-end gap-2 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  class="min-h-10 rounded-lg border border-slate-700 px-3 text-xs font-medium text-slate-300 hover:border-cyan-700 hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                  (click)="edit(resource)"
                  [attr.aria-label]="'Modifier ' + resource.nom"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  class="min-h-10 rounded-lg border border-slate-800 px-3 text-xs font-medium text-rose-300 hover:border-rose-900 hover:bg-rose-950/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-300 disabled:opacity-50"
                  [disabled]="deletingId() === resource.id"
                  (click)="remove(resource)"
                  [attr.aria-label]="'Retirer ' + resource.nom"
                >
                  {{ deletingId() === resource.id ? 'Suppression…' : 'Retirer' }}
                </button>
              </footer>
            </article>
          }
        </div>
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
        border: 1px solid #334155;
        border-radius: 0.75rem;
        background: #020617;
        padding: 0.78rem 0.9rem;
        color: #f1f5f9;
        outline: none;
      }
      .field:focus {
        border-color: #22d3ee;
        box-shadow: 0 0 0 3px rgb(34 211 238 / 0.12);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourcesPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ResourceService);
  readonly resources = signal<Resource[]>([]);
  readonly query = signal('');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly editorOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly error = signal('');
  readonly notice = signal('');
  readonly filteredResources = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();
    if (!query) return this.resources();
    return this.resources().filter((resource) =>
      [
        resource.nom,
        resource.categorie,
        resource.description ?? '',
        resource.emplacement ?? '',
      ].some((value) => value.toLocaleLowerCase().includes(query)),
    );
  });

  readonly form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    categorie: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    description: ['', [Validators.maxLength(1000)]],
    quantite: [
      1,
      [
        Validators.required,
        Validators.min(0),
        Validators.max(1_000_000),
        Validators.pattern(/^\d+$/),
      ],
    ],
    unite: ['unité', [Validators.required, Validators.minLength(1), Validators.maxLength(24)]],
    emplacement: ['', [Validators.maxLength(120)]],
    statut: ['DISPONIBLE' as ResourceStatus, Validators.required],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.error.set('');
    this.loading.set(true);
    this.service
      .list()
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resources) => this.resources.set(resources),
        error: (error: Error) => this.error.set(error.message),
      });
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({
      nom: '',
      categorie: '',
      description: '',
      quantite: 1,
      unite: 'unité',
      emplacement: '',
      statut: 'DISPONIBLE',
    });
    this.error.set('');
    this.editorOpen.set(true);
  }

  edit(resource: Resource): void {
    this.editingId.set(resource.id);
    this.form.reset({
      nom: resource.nom,
      categorie: resource.categorie,
      description: resource.description ?? '',
      quantite: resource.quantite,
      unite: resource.unite,
      emplacement: resource.emplacement ?? '',
      statut: resource.statut,
    });
    this.error.set('');
    this.editorOpen.set(true);
  }

  cancelEdit(): void {
    this.editorOpen.set(false);
    this.editingId.set(null);
    this.form.reset({
      nom: '',
      categorie: '',
      description: '',
      quantite: 1,
      unite: 'unité',
      emplacement: '',
      statut: 'DISPONIBLE',
    });
  }

  save(): void {
    this.error.set('');
    this.notice.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('Vérifiez les champs obligatoires et les limites indiquées.');
      return;
    }

    const raw = this.form.getRawValue();
    const input: ResourceInput = {
      nom: raw.nom.trim(),
      categorie: raw.categorie.trim(),
      description: raw.description.trim() || null,
      quantite: Number(raw.quantite),
      unite: raw.unite.trim(),
      emplacement: raw.emplacement.trim() || null,
      statut: raw.statut,
    };
    const resourceId = this.editingId();
    this.saving.set(true);
    const request =
      resourceId === null ? this.service.create(input) : this.service.update(resourceId, input);
    request
      .pipe(finalize(() => this.saving.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resource) => {
          this.form.markAsPristine();
          this.cancelEdit();
          this.notice.set(
            resourceId === null
              ? `${resource.nom} a été ajouté à l’inventaire.`
              : `${resource.nom} a été mis à jour.`,
          );
          this.load();
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  remove(resource: Resource): void {
    if (!window.confirm(`Retirer « ${resource.nom} » de l’inventaire ?`)) return;
    this.error.set('');
    this.notice.set('');
    this.deletingId.set(resource.id);
    this.service
      .delete(resource.id)
      .pipe(finalize(() => this.deletingId.set(null)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notice.set(`${resource.nom} a été retiré de l’inventaire.`);
          this.load();
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  statusLabel(status: ResourceStatus): string {
    return { DISPONIBLE: 'Disponible', UTILISEE: 'Utilisée', MAINTENANCE: 'Maintenance' }[status];
  }
  statusClass(status: ResourceStatus): string {
    return {
      DISPONIBLE: 'border-emerald-900 bg-emerald-950/40 text-emerald-200',
      UTILISEE: 'border-cyan-900 bg-cyan-950/40 text-cyan-200',
      MAINTENANCE: 'border-amber-900 bg-amber-950/40 text-amber-200',
    }[status];
  }
}
