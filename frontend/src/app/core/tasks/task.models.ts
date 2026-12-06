export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE';
export type TaskPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface TaskPerson {
  id: number;
  nomComplet: string;
  email: string;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueAt: string;
  createdAt: string;
  updatedAt: string;
  assignedTo: TaskPerson;
  createdBy: TaskPerson;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  dueAt: string;
  assignedToId: number;
  priority: TaskPriority;
}

export const taskStatuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE'];
