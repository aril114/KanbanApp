import { Component, inject } from '@angular/core';
import { MatFormField, MatLabel, MatError } from "@angular/material/form-field";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatInput } from "@angular/material/input";
import { MatButton } from "@angular/material/button";
import { CenteredCard } from "../shared/centered-card/centered-card";
import { Api } from '../../../api/api';
import { HttpClient } from '@angular/common/http';
import { loginPost, LoginPost$Params } from '../../../api/functions';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../services/auth-service';
import { MatToolbar } from "@angular/material/toolbar";
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-login',
  imports: [MatFormField, MatLabel, FormsModule, ReactiveFormsModule, MatError, MatInput, MatButton, CenteredCard, RouterLink],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
})
export class LoginPage {
  private _snackBar = inject(MatSnackBar);
  api = inject(Api);
  httpClient = inject(HttpClient);
  authService = inject(AuthService);

  loginFormGroup = new FormGroup({
    emailFormControl: new FormControl('', [Validators.required, Validators.email]),
    passwordFormControl: new FormControl('', [])
  })

  async submit() {
    await this.api.invoke(loginPost,
      {
        body: {
          email: this.loginFormGroup.controls.emailFormControl.value,
          password: this.loginFormGroup.controls.passwordFormControl.value
        },
        useCookies: true
      } as LoginPost$Params)
      .then(_ => {
        this.authService.loggedIn();
      })
      .catch(_ => this._snackBar.open("Login failed", undefined, { duration: 2000 }));
  }
}
