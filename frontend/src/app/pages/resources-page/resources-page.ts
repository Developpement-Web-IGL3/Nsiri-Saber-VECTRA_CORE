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
import { Resource, ResourceInput, ResourceStatus } from '../../core/resources/resource.models';
import { ResourceService } from '../../core/resources/resource.service';
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-resources-page',
  imports: [DecimalPipe, ReactiveFormsModule, TranslatePipe],
=======

@Component({
  selector: 'app-resources-page',
  imports: [DecimalPipe, ReactiveFormsModule],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './resources-page.html',
  styleUrl: './resources-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourcesPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ResourceService);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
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
<<<<<<< HEAD
              ? this.i18n.translate('{name} a été ajouté à l’inventaire.', { name: resource.nom })
              : this.i18n.translate('{name} a été mis à jour.', { name: resource.nom }),
=======
              ? `${resource.nom} a été ajouté à l’inventaire.`
              : `${resource.nom} a été mis à jour.`,
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
          );
          this.load();
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  remove(resource: Resource): void {
<<<<<<< HEAD
    if (
      !window.confirm(
        this.i18n.translate('Retirer « {name} » de l’inventaire ?', { name: resource.nom }),
      )
    )
      return;
=======
    if (!window.confirm(`Retirer « ${resource.nom} » de l’inventaire ?`)) return;
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
    this.error.set('');
    this.notice.set('');
    this.deletingId.set(resource.id);
    this.service
      .delete(resource.id)
      .pipe(finalize(() => this.deletingId.set(null)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
<<<<<<< HEAD
          this.notice.set(
            this.i18n.translate('{name} a été retiré de l’inventaire.', { name: resource.nom }),
          );
=======
          this.notice.set(`${resource.nom} a été retiré de l’inventaire.`);
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
          this.load();
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  statusLabel(status: ResourceStatus): string {
<<<<<<< HEAD
    return this.i18n.translate(
      { DISPONIBLE: 'Disponible', UTILISEE: 'Utilisée', MAINTENANCE: 'Maintenance' }[status],
    );
=======
    return { DISPONIBLE: 'Disponible', UTILISEE: 'Utilisée', MAINTENANCE: 'Maintenance' }[status];
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  }
  statusClass(status: ResourceStatus): string {
    return {
      DISPONIBLE: 'border-emerald-900 bg-emerald-950/40 text-emerald-200',
      UTILISEE: 'border-cyan-900 bg-cyan-950/40 text-cyan-200',
      MAINTENANCE: 'border-amber-900 bg-amber-950/40 text-amber-200',
    }[status];
  }
}
