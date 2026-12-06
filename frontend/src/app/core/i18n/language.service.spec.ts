import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  afterEach(() => {
    localStorage.removeItem('vectra-language');
    document.documentElement.lang = 'fr';
  });

  it('defaults to French and persists an English selection', () => {
    localStorage.removeItem('vectra-language');
    TestBed.configureTestingModule({});
    const language = TestBed.inject(LanguageService);

    expect(language.language()).toBe('fr');
    expect(language.translate('Actualiser')).toBe('Actualiser');

    language.setLanguage('en');

    expect(language.language()).toBe('en');
    expect(language.locale()).toBe('en-US');
    expect(language.translate('Actualiser')).toBe('Refresh');
    expect(localStorage.getItem('vectra-language')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('restores a previously selected language', () => {
    localStorage.setItem('vectra-language', 'en');
    TestBed.configureTestingModule({});

    expect(TestBed.inject(LanguageService).language()).toBe('en');
  });
});
