import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideMarkdown } from 'ngx-markdown';
import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpRequest, HttpStatusCode, provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { provideApiConfiguration } from './api/api-configuration';
import { AuthService } from './services/auth-service';

const API_URL = 'http://localhost:5196';

// Resets auth in case of getting 401 error from backend
export function authResetInterceptor(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) {
  const authService = inject(AuthService);

  return next(req).pipe(tap({
    error: error => {
      if (error instanceof HttpErrorResponse && req.url.startsWith(API_URL)
        && error.status == HttpStatusCode.Unauthorized) {
        authService.logout();
      }
    }
  }));
}

// Sending auth cookies to API backend
export function withCredentialsInterceptor(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
  if (req.url.startsWith(API_URL)) {
    return next(req.clone({ withCredentials: true }))
  }

  return next(req);
}



export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), provideClientHydration(withEventReplay()),
    provideMarkdown(),
    provideHttpClient(withInterceptors([withCredentialsInterceptor, authResetInterceptor]), withFetch()),
    provideApiConfiguration(API_URL)
  ]
};
