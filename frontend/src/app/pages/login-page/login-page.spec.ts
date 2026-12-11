import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { LoginPage, safeReturnUrl } from './login-page';

describe('LoginPage', () => {
  it('requires an identifier and password before submitting', () => {
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([]), { provide: AuthService, useValue: {} }],
    });
    const page = TestBed.createComponent(LoginPage).componentInstance;

    expect(page.loginForm.invalid).toBe(true);
    page.loginForm.setValue({ identifier: 'saber', password: 'password' });
    expect(page.loginForm.valid).toBe(true);
  });

  it('requires matching password confirmation when registering', () => {
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([]), { provide: AuthService, useValue: {} }],
    });
    const page = TestBed.createComponent(LoginPage).componentInstance;

    page.registerForm.controls.password.setValue('long-password-123');
    page.registerForm.controls.confirmPassword.setValue('different-password');
    expect(page.registerForm.hasError('fieldsMismatch')).toBe(true);

    page.registerForm.controls.confirmPassword.setValue('long-password-123');
    expect(page.registerForm.hasError('fieldsMismatch')).toBe(false);
  });

  it('allows the signup button to show validation when fields are incomplete', async () => {
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            companies: () => of([{ id: 1, nom: 'Vectra', slug: 'vectra' }]),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(LoginPage);
    await fixture.whenStable();

    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]');
    (tabs[1] as HTMLButtonElement).click();
    await fixture.whenStable();

    const submit = fixture.nativeElement.querySelector(
      'form.register-form button[type="submit"]',
    ) as HTMLButtonElement;
    expect(submit.disabled).toBe(false);
    submit.click();
    await fixture.whenStable();

    expect(
      fixture.nativeElement.querySelectorAll('.register-form .field-error[role="alert"]'),
    ).toHaveLength(6);
    expect(fixture.nativeElement.querySelector('#full-name')?.getAttribute('aria-invalid')).toBe(
      'true',
    );
    expect(fixture.nativeElement.querySelector('#full-name-error')?.textContent).toContain(
      'Ce champ est obligatoire.',
    );
    expect(fixture.nativeElement.querySelector('#register-email-error')?.textContent).toContain(
      'Ce champ est obligatoire.',
    );
    expect(fixture.nativeElement.querySelector('#confirm-password-error')?.textContent).toContain(
      'Ce champ est obligatoire.',
    );

    const fullName = fixture.nativeElement.querySelector('#full-name') as HTMLInputElement;
    fullName.value = 'A';
    fullName.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#full-name-error')?.textContent).toContain(
      'Saisissez au moins 2 caractères.',
    );
  });

  it('accepts local return paths and falls back for external or malformed URLs', () => {
    expect(safeReturnUrl('/pays/4/modifier', '/overview')).toBe('/pays/4/modifier');
    expect(safeReturnUrl('https://evil.test', '/overview')).toBe('/overview');
    expect(safeReturnUrl('//evil.test/path', '/overview')).toBe('/overview');
    expect(safeReturnUrl(null, '/admin')).toBe('/admin');
  });
});
