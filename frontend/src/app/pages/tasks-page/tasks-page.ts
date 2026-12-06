import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import {
  CreateTaskInput,
  Task,
  TaskPerson,
  TaskPriority,
  TaskStatus,
  taskStatuses,
} from '../../core/tasks/task.models';
import { TaskService } from '../../core/tasks/task.service';
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { EmptyState } from '../../shared/empty-state/empty-state';

@Component({
  selector: 'app-tasks-page',
  imports: [DatePipe, ReactiveFormsModule, TranslatePipe, EmptyState],
=======

@Component({
  selector: 'app-tasks-page',
  imports: [DatePipe, ReactiveFormsModule],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './tasks-page.html',
  styleUrl: './tasks-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasksPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly service = inject(TaskService);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18

  readonly taskStatuses = taskStatuses;
  readonly isTeamLead = computed(() => this.auth.user()?.role === 'CHEF_EQUIPE');
  readonly tasks = signal<Task[]>([]);
  readonly assignees = signal<TaskPerson[]>([]);
  readonly statusDrafts = signal<Partial<Record<number, TaskStatus>>>({});
  readonly loading = signal(true);
  readonly assigneesLoading = signal(false);
  readonly saving = signal(false);
  readonly statusSavingId = signal<number | null>(null);
  readonly error = signal('');
  readonly notice = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    assignedToId: [0, [Validators.required, Validators.min(1)]],
    title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(160)]],
    description: ['', [Validators.maxLength(2000)]],
    dueAt: ['', [Validators.required]],
    priority: ['NORMAL' as TaskPriority, [Validators.required]],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.service
      .list()
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tasks) => this.tasks.set(tasks),
        error: (error: Error) => this.error.set(error.message),
      });

    if (this.isTeamLead()) this.loadAssignees();
  }

  loadAssignees(): void {
    this.assigneesLoading.set(true);
    this.service
      .assignees()
      .pipe(finalize(() => this.assigneesLoading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (assignees) => this.assignees.set(assignees),
        error: (error: Error) => this.error.set(error.message),
      });
  }

  create(): void {
    this.error.set('');
    this.notice.set('');
    this.form.markAllAsTouched();
    const raw = this.form.getRawValue();
    if (this.form.invalid || !raw.title.trim()) {
      this.error.set('Renseignez un employé, un titre et une échéance valide.');
      return;
    }

    const dueAt = new Date(raw.dueAt);
    if (!Number.isFinite(dueAt.getTime())) {
      this.error.set('L’échéance indiquée n’est pas valide.');
      return;
    }

    const input: CreateTaskInput = {
      assignedToId: raw.assignedToId,
      title: raw.title.trim(),
      ...(raw.description.trim() ? { description: raw.description.trim() } : {}),
      dueAt: dueAt.toISOString(),
      priority: raw.priority,
    };
    this.saving.set(true);
    this.service
      .create(input)
      .pipe(finalize(() => this.saving.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (task) => {
          this.tasks.update((tasks) =>
            [...tasks, task].sort(
              (first, second) => new Date(first.dueAt).getTime() - new Date(second.dueAt).getTime(),
            ),
          );
          this.form.reset({
            assignedToId: 0,
            title: '',
            description: '',
            dueAt: '',
            priority: 'NORMAL',
          });
          this.notice.set(
<<<<<<< HEAD
            this.i18n.translate('La tâche « {title} » a été assignée à {name}.', {
              title: task.title,
              name: task.assignedTo.nomComplet,
            }),
=======
            `La tâche « ${task.title} » a été assignée à ${task.assignedTo.nomComplet}.`,
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
          );
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  setStatusDraft(id: number, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    const status = taskStatuses.find((candidate) => candidate === value);
    if (status) this.statusDrafts.update((drafts) => ({ ...drafts, [id]: status }));
  }

  updateStatus(task: Task): void {
    const status = this.statusDrafts()[task.id] ?? task.status;
    if (status === task.status) return;
    this.error.set('');
    this.notice.set('');
    this.statusSavingId.set(task.id);
    this.service
      .updateStatus(task.id, status)
      .pipe(finalize(() => this.statusSavingId.set(null)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.tasks.update((tasks) =>
            tasks.map((candidate) => (candidate.id === updated.id ? updated : candidate)),
          );
          this.statusDrafts.update((drafts) => {
            const remaining = { ...drafts };
            delete remaining[task.id];
            return remaining;
          });
          this.notice.set(
<<<<<<< HEAD
            this.i18n.translate('L’état de « {title} » est maintenant « {status} ».', {
              title: updated.title,
              status: this.statusLabel(updated.status),
            }),
=======
            `L’état de « ${updated.title} » est maintenant « ${this.statusLabel(updated.status)} ».`,
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
          );
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  statusLabel(status: TaskStatus): string {
<<<<<<< HEAD
    return this.i18n.translate(
      {
        TODO: 'À faire',
        IN_PROGRESS: 'En cours',
        BLOCKED: 'Bloquée',
        DONE: 'Terminée',
      }[status],
    );
  }

  priorityLabel(priority: TaskPriority): string {
    return this.i18n.translate(
      {
        LOW: 'Priorité basse',
        NORMAL: 'Priorité normale',
        HIGH: 'Priorité haute',
        URGENT: 'Urgente',
      }[priority],
    );
=======
    return {
      TODO: 'À faire',
      IN_PROGRESS: 'En cours',
      BLOCKED: 'Bloquée',
      DONE: 'Terminée',
    }[status];
  }

  priorityLabel(priority: TaskPriority): string {
    return {
      LOW: 'Priorité basse',
      NORMAL: 'Priorité normale',
      HIGH: 'Priorité haute',
      URGENT: 'Urgente',
    }[priority];
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  }

  isOverdue(task: Task): boolean {
    return task.status !== 'DONE' && new Date(task.dueAt).getTime() < Date.now();
  }
}
