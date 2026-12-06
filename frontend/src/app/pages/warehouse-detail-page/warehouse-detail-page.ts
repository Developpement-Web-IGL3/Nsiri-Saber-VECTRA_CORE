import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Warehouse, WarehouseAssignments } from '../../core/warehouses/warehouse.models';
import { WarehouseService } from '../../core/warehouses/warehouse.service';
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-warehouse-detail-page',
  imports: [RouterLink, TranslatePipe],
=======

@Component({
  selector: 'app-warehouse-detail-page',
  imports: [RouterLink],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './warehouse-detail-page.html',
  styleUrl: './warehouse-detail-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WarehouseDetailPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(WarehouseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  readonly warehouse = signal<Warehouse | null>(null);
  readonly assignments = signal<WarehouseAssignments | null>(null);
  readonly selectedIds = signal<number[]>([]);
  readonly loading = signal(true);
  readonly assignmentLoading = signal(false);
  readonly savingAssignments = signal(false);
  readonly canManage = signal(this.auth.user()?.role === 'PDG');
  readonly error = signal('');
  readonly notice = signal('');
  private savedIds: number[] = [];

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('warehouseId'));
    this.service
      .get(id)
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (warehouse) => {
          this.warehouse.set(warehouse);
          if (this.canManage()) this.loadAssignments(id);
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  private loadAssignments(id: number): void {
    this.assignmentLoading.set(true);
    this.service
      .assignments(id)
      .pipe(finalize(() => this.assignmentLoading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.assignments.set(result);
          this.selectedIds.set(result.userIds);
          this.savedIds = [...result.userIds];
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  toggle(id: number, checked: boolean): void {
    this.selectedIds.update((ids) =>
      checked ? [...new Set([...ids, id])] : ids.filter((entry) => entry !== id),
    );
  }

  assignmentsChanged(): boolean {
    const current = [...this.selectedIds()].sort((a, b) => a - b);
    const saved = [...this.savedIds].sort((a, b) => a - b);
    return current.length !== saved.length || current.some((id, index) => id !== saved[index]);
  }

  saveAssignments(): void {
    const warehouse = this.warehouse();
    if (!warehouse) return;
    this.error.set('');
    this.notice.set('');
    this.savingAssignments.set(true);
    this.service
      .setAssignments(warehouse.id, this.selectedIds())
      .pipe(finalize(() => this.savingAssignments.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.savedIds = [...result.userIds];
          this.selectedIds.set(result.userIds);
<<<<<<< HEAD
          this.notice.set(this.i18n.translate('Les affectations ont été mises à jour.'));
=======
          this.notice.set('Les affectations ont été mises à jour.');
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  capacityPercent(warehouse: Warehouse): number {
    return Math.min(100, Math.round((warehouse.capaciteActuelle / warehouse.capaciteTotale) * 100));
  }

  archive(warehouse: Warehouse): void {
<<<<<<< HEAD
    if (
      !window.confirm(
        this.i18n.translate('Archiver « {name} » ? Le site sera masqué des listes actives.', {
          name: warehouse.nomEntrepot,
        }),
      )
    )
      return;
=======
    if (!window.confirm(`Archiver « ${warehouse.nomEntrepot} » ?`)) return;
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
    this.service
      .archive(warehouse.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => void this.router.navigate(['/pays', warehouse.paysId, 'entrepots']),
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
