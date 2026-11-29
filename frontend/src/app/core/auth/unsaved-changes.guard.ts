import { CanDeactivateFn } from '@angular/router';

export interface DirtyFormPage {
  canLeave(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<DirtyFormPage> = (component) =>
  component.canLeave();
