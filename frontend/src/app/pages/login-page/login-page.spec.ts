import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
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

  it('accepts local return paths and falls back for external or malformed URLs', () => {
    expect(safeReturnUrl('/pays/4/modifier', '/overview')).toBe('/pays/4/modifier');
    expect(safeReturnUrl('https://evil.test', '/overview')).toBe('/overview');
    expect(safeReturnUrl('//evil.test/path', '/overview')).toBe('/overview');
    expect(safeReturnUrl(null, '/admin')).toBe('/admin');
  });
});
