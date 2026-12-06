import { LOCALE_ID, ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
<<<<<<< HEAD
import localeEn from '@angular/common/locales/en';
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/auth/auth.interceptor';
import { routes } from './app.routes';

registerLocaleData(localeFr);
<<<<<<< HEAD
registerLocaleData(localeEn);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'fr-FR' },
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
