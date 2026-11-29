import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AuthService } from './core/auth/auth.service';
import { App } from './app';

@Component({ template: '<p>Countries</p>' })
class TestPage {}

describe('App navigation', () => {
  it('marks the active route for assistive technology in desktop and mobile navigation', async () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([{ path: 'pays', component: TestPage }]),
        {
          provide: AuthService,
          useValue: {
            session: signal({
              token: 'test',
              user: { id: 1, nomComplet: 'Saber', role: 'PDG', companyId: 1 },
            }),
            logout: () => undefined,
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
    expect(activeCountryLinks).toHaveLength(2);
  });
});
