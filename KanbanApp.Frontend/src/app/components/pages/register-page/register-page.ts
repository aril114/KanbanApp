import { Component, inject } from '@angular/core';
import { MatFormField, MatLabel, MatError } from "@angular/material/form-field";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatInput } from "@angular/material/input";
import { MatButton } from "@angular/material/button";
import { CenteredCard } from "../shared/centered-card/centered-card";
import { Api } from '../../../api/api';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../services/auth-service';
import { registerPost, RegisterPost$Params } from '../../../api/functions';
import { Router, RouterLink } from '@angular/router';
import { LoginRoute } from '../../../app.routes';
import { MatToolbar } from "@angular/material/toolbar";

@Component({
  selector: 'app-register',
  imports: [MatFormField, MatLabel, FormsModule, ReactiveFormsModule, MatError, MatInput, MatButton, CenteredCard, RouterLink],
  templateUrl: './register-page.html',
  styleUrl: './register-page.scss',
})
export class RegisterPage {
  private _snackBar = inject(MatSnackBar);
  api = inject(Api);
  httpClient = inject(HttpClient);
  authService = inject(AuthService);
  router = inject(Router);

  registerFormGroup = new FormGroup({
    emailFormControl: new FormControl('', [Validators.required, Validators.email]),
    passwordFormControl: new FormControl('', [Validators.required])
  })

  async submit() {
    await this.api.invoke(registerPost,
      {
        body: {
          email: this.registerFormGroup.controls.emailFormControl.value,
          password: this.registerFormGroup.controls.passwordFormControl.value
        },
        useCookies: true
      } as RegisterPost$Params)
      .then(_ => {
        this._snackBar.open("Registration is successful!", undefined, { duration: 2000 });
        this.router.navigateByUrl(LoginRoute.path);
      })
      .catch(_ => this._snackBar.open("Registration failed!", undefined, { duration: 2000 }));
  }
}
