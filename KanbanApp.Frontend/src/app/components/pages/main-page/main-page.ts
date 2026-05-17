import { Component, inject, OnInit, signal } from '@angular/core';
import { BoardFull } from '../../../api/models';
import { Api } from '../../../api/api';
import { getCurrentUserBoards } from '../../../api/functions';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressBar } from "@angular/material/progress-bar";
import { BoardComponent } from "../../board-component/board-component";
import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { MatToolbar } from "@angular/material/toolbar";
import { MatIcon } from "@angular/material/icon";
import { MatIconButton } from "@angular/material/button";
import { MatTooltip } from "@angular/material/tooltip";
import { AuthService } from '../../../services/auth-service';

@Component({
  selector: 'app-main-page',
  imports: [MatProgressBar, BoardComponent, MatToolbar, MatIcon, MatIconButton, MatTooltip],
  templateUrl: './main-page.html',
  styleUrl: './main-page.scss',
})
export class MainPage implements OnInit {
  authService = inject(AuthService);
  private _snackBar = inject(MatSnackBar)
  userBoards: BoardFull[] | undefined;
  api = inject(Api);

  isLoading = signal(true);

  async ngOnInit() {
    await this.api.invoke(getCurrentUserBoards)
      .then(userBoards => this.userBoards = userBoards)
      .catch(error => {
        if (error instanceof HttpErrorResponse && error.status == HttpStatusCode.Unauthorized) return;
        this._snackBar.open("Error loading boards", "Dismiss");
      })
      .finally(() => this.isLoading.set(false));
  }
}
