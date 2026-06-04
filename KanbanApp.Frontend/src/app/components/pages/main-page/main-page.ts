import { Component, inject, OnInit, signal } from '@angular/core';
import { Api } from '../../../api/api';
import { deleteBoard, getCurrentUserBoards } from '../../../api/functions';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressBar } from "@angular/material/progress-bar";
import { BoardComponent } from "../../board-component/board-component";
import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { MatToolbar } from "@angular/material/toolbar";
import { MatIcon } from "@angular/material/icon";
import { MatIconButton } from "@angular/material/button";
import { MatTooltip } from "@angular/material/tooltip";
import { AuthService } from '../../../services/auth-service';
import { Board } from '../../../models/board.model';
import { ModelsService } from '../../../services/models-service';

@Component({
  selector: 'app-main-page',
  imports: [MatProgressBar, BoardComponent, MatToolbar, MatIcon, MatIconButton, MatTooltip],
  templateUrl: './main-page.html',
  styleUrl: './main-page.scss',
})
export class MainPage implements OnInit {
  authService = inject(AuthService);
  private _snackbar = inject(MatSnackBar)
  api = inject(Api);
  isLoading = signal(true);
  modelsService = inject(ModelsService);
  userBoards = this.modelsService.userBoards;

  private _nextNewBoardId = -1;

  async ngOnInit() {
    await this.api.invoke(getCurrentUserBoards)
    .then(apiBoards => {
      const userBoards = apiBoards.map(apiBoard => { return { ...apiBoard, IsEditable: false, IsValid: true } });
      this.userBoards.set(userBoards);
      })
      .catch(error => {
        if (error instanceof HttpErrorResponse && error.status == HttpStatusCode.Unauthorized) return;
        this._snackbar.open("Error loading boards", "Dismiss");
      })
      .finally(() => this.isLoading.set(false));
  }

  addBoard() {
    this.userBoards.update(ubs => [...ubs, { id: this._nextNewBoardId--, IsEditable: true, title: '', tasks: [] }])
  }

  deleteBoard(board: Board) {
    if (Number(board.id) >= 0) {
      this.api.invoke(deleteBoard, { id: Number(board.id) })
        .then((_) => {
          this.userBoards.update(ubs => ubs.filter(b => b != board));
        })
        .catch(() => this.onNetworkError());
    }

    else {
      this.userBoards.update(ubs => ubs.filter(b => b != board));
    }
  }

  onNetworkError() {
    this._snackbar.open("Network error", undefined, { duration: 1000 });
  }
}
