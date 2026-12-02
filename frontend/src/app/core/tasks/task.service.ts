import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { CreateTaskInput, Task, TaskPerson, TaskStatus } from './task.models';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<Task[]>('/api/tasks');
  }

  assignees() {
    return this.http.get<TaskPerson[]>('/api/tasks/assignees');
  }

  create(input: CreateTaskInput) {
    return this.http.post<Task>('/api/tasks', input);
  }

  updateStatus(id: number, status: TaskStatus) {
    return this.http.patch<Task>(`/api/tasks/${id}/status`, { status });
  }
}
