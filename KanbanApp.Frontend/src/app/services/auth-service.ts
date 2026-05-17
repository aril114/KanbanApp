import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LoginRoute, MainPageRoute } from '../app.routes';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  public isAuthenticated = signal(localStorage.getItem('isAuthenticated') != null);
  router = inject(Router);

  public loggedIn() {
    localStorage.setItem('isAuthenticated', 'true')
    this.isAuthenticated.set(true)
    this.router.navigateByUrl(MainPageRoute.path);
  }

  public logout() {
    this.isAuthenticated.set(false);
    localStorage.removeItem('isAuthenticated')
    this.router.navigateByUrl(LoginRoute.path);
  }
}
