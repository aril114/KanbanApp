import { Routes } from '@angular/router';
import { LoginPage } from './components/pages/login-page/login-page';
import { MainPage } from './components/pages/main-page/main-page';
import { authGuard } from './auth-guard';
import { RegisterPage } from './components/pages/register-page/register-page';

export const LoginRoute = {
    path: "login",
    component: LoginPage
}

export const RegistrationRoute = {
    path: "register",
    component: RegisterPage
}

export const MainPageRoute = {
    path: "",
    component: MainPage,
    canActivate: [authGuard]
}

export const routes: Routes = [
    LoginRoute,
    MainPageRoute,
    RegistrationRoute
];
