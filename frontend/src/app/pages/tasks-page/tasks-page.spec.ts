<<<<<<< HEAD
import { registerLocaleData } from '@angular/common';
import localeEn from '@angular/common/locales/en';
import localeFr from '@angular/common/locales/fr';
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { Task, TaskPerson } from '../../core/tasks/task.models';
import { TaskService } from '../../core/tasks/task.service';
import { TasksPage } from './tasks-page';

<<<<<<< HEAD
registerLocaleData(localeEn);
registerLocaleData(localeFr);

=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
const employee: TaskPerson = {
  id: 8,
  nomComplet: 'Employé Exemple',
  email: 'employe@example.test',
};

const teamLead: TaskPerson = {
  id: 4,
  nomComplet: 'Chef Exemple',
  email: 'chef@example.test',
};

const task: Task = {
  id: 12,
  title: 'Préparer une expédition',
  description: 'Vérifier les documents.',
  status: 'TODO',
  priority: 'HIGH',
  dueAt: '2030-01-15T16:30:00.000Z',
  createdAt: '2030-01-01T10:00:00.000Z',
  updatedAt: '2030-01-01T10:00:00.000Z',
  assignedTo: employee,
  createdBy: teamLead,
};

describe('TasksPage', () => {
  it('shows assigned work and lets an employee update its status', async () => {
    const service = {
      list: vi.fn(() => of([task])),
      assignees: vi.fn(() => of([])),
      create: vi.fn(),
      updateStatus: vi.fn(() => of({ ...task, status: 'IN_PROGRESS' as const })),
    };
    TestBed.configureTestingModule({
      imports: [TasksPage],
      providers: [
        { provide: AuthService, useValue: { user: () => ({ role: 'EMPLOYE', companyId: 3 }) } },
        { provide: TaskService, useValue: service },
      ],
    });

    const fixture = TestBed.createComponent(TasksPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Mes tâches');
    expect(fixture.nativeElement.textContent).toContain('Chef Exemple');
    const statusSelect = fixture.nativeElement.querySelector(
      'select[aria-label="Nouvel état pour Préparer une expédition"]',
    ) as HTMLSelectElement;
    statusSelect.value = 'IN_PROGRESS';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    const buttons = fixture.nativeElement.querySelectorAll(
      'button',
    ) as NodeListOf<HTMLButtonElement>;
    const updateButton = Array.from(buttons).find((button) =>
      (button.textContent ?? '').includes('Enregistrer l’état'),
    ) as HTMLButtonElement;
    updateButton.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(service.updateStatus).toHaveBeenCalledWith(task.id, 'IN_PROGRESS');
    expect(fixture.nativeElement.textContent).toContain('En cours');
  });

  it('preselects the current status for an employee', async () => {
    const assignedTask = { ...task, status: 'IN_PROGRESS' as const };
    const service = {
      list: vi.fn(() => of([assignedTask])),
      assignees: vi.fn(() => of([])),
      create: vi.fn(),
      updateStatus: vi.fn(),
    };
    TestBed.configureTestingModule({
      imports: [TasksPage],
      providers: [
        { provide: AuthService, useValue: { user: () => ({ role: 'EMPLOYE', companyId: 3 }) } },
        { provide: TaskService, useValue: service },
      ],
    });

    const fixture = TestBed.createComponent(TasksPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const statusSelect = fixture.nativeElement.querySelector(
      'select[aria-label="Nouvel état pour Préparer une expédition"]',
    ) as HTMLSelectElement;
    expect(statusSelect.value).toBe('IN_PROGRESS');
  });

  it('lets a team lead assign a task with its deadline and priority', async () => {
    const service = {
      list: vi.fn(() => of([])),
      assignees: vi.fn(() => of([employee])),
      create: vi.fn(() => of(task)),
      updateStatus: vi.fn(),
    };
    TestBed.configureTestingModule({
      imports: [TasksPage],
      providers: [
        { provide: AuthService, useValue: { user: () => ({ role: 'CHEF_EQUIPE', companyId: 3 }) } },
        { provide: TaskService, useValue: service },
      ],
    });

    const fixture = TestBed.createComponent(TasksPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.form.setValue({
      assignedToId: employee.id,
      title: 'Préparer une expédition',
      description: 'Vérifier les documents.',
      dueAt: '2030-01-15T16:30',
      priority: 'HIGH',
    });
    component.create();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(service.create).toHaveBeenCalledWith({
      assignedToId: employee.id,
      title: 'Préparer une expédition',
      description: 'Vérifier les documents.',
      dueAt: new Date('2030-01-15T16:30').toISOString(),
      priority: 'HIGH',
    });
    expect(fixture.nativeElement.textContent).toContain('La tâche');
  });
});
