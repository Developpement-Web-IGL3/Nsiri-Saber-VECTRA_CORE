import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from './core/auth/auth.service';
import { App } from './app';

@Component({ template: '<p>Countries</p>' })
class TestPage {}

describe('App navigation', () => {
  it('marks the active route and exposes the mobile navigation state', async () => {
    const logout = vi.fn();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([
          { path: 'pays', component: TestPage },
          { path: 'login', component: TestPage },
        ]),
        {
          provide: AuthService,
          useValue: {
            session: signal({
              token: 'test',
              user: { id: 1, nomComplet: 'Saber', role: 'PDG', companyId: 1 },
            }),
            user: () => ({
              id: 1,
              nomComplet: 'Saber Nsiri',
              username: 'saber',
              email: 'saber@example.test',
              role: 'PDG',
              status: 'ACTIF',
              companyId: 1,
            }),
            logout,
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/pays');
    await fixture.whenStable();

    const activeCountryLinks = fixture.nativeElement.querySelectorAll(
      'a[routerLink="/pays"][aria-current="page"]',
    );
    expect(activeCountryLinks).toHaveLength(1);

    const menuToggle = fixture.nativeElement.querySelector('.menu-toggle') as HTMLButtonElement;
    expect(menuToggle.getAttribute('aria-expanded')).toBe('false');
    expect(menuToggle.getAttribute('aria-controls')).toBe('primary-navigation');
    menuToggle.click();
    fixture.detectChanges();
    expect(menuToggle.getAttribute('aria-expanded')).toBe('true');
    expect(menuToggle.getAttribute('aria-label')).toBe('Fermer le menu');

<<<<<<< HEAD
    const logoutButton = fixture.nativeElement.querySelector('.logout-button') as HTMLButtonElement;
    expect(logoutButton.textContent.trim()).toBe('Déconnexion');
    expect(logoutButton.previousElementSibling?.classList.contains('profile-card')).toBe(true);
    logoutButton.click();
=======
    fixture.nativeElement.querySelector('.logout-button').click();
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
    await fixture.whenStable();
    expect(logout).toHaveBeenCalledOnce();
    expect(TestBed.inject(Router).url).toBe('/login');
  });
});
