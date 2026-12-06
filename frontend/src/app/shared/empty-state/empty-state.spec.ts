import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  let component: EmptyState;
  let fixture: ComponentFixture<EmptyState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyState],
    }).compileComponents();

    fixture = TestBed.createComponent(EmptyState);
    component = fixture.componentInstance;
  });

  it('renders its inputs and emits the action when requested', () => {
    fixture.componentRef.setInput('title', 'Nothing here');
    fixture.componentRef.setInput('description', 'Try again later.');
    fixture.componentRef.setInput('actionLabel', 'Refresh');
    fixture.componentRef.setInput('disabled', false);
    const action = vi.fn();
    component.action.subscribe(action);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nothing here');
    expect(fixture.nativeElement.textContent).toContain('Try again later.');
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();

    expect(action).toHaveBeenCalledOnce();
  });

  it('disables the action when requested', () => {
    fixture.componentRef.setInput('title', 'Nothing here');
    fixture.componentRef.setInput('description', 'Try again later.');
    fixture.componentRef.setInput('actionLabel', 'Refresh');
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('button').disabled).toBe(true);
  });
});
