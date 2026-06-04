import { Component, computed, inject, model, OnInit, output } from '@angular/core';
import {
  MatCard,
  MatCardHeader,
  MatCardContent,
  MatCardTitle,
  MatCardActions
} from "@angular/material/card";
import { TaskComponent } from "../task-component/task-component";
import { MatIconButton } from "@angular/material/button";
import { MatIcon } from "@angular/material/icon";
import { MatDivider } from "@angular/material/divider";
import { Task } from '../../models/task.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltip } from "@angular/material/tooltip";
import { Api } from '../../api/api';
import { createBoard, updateBoard } from '../../api/functions';
import { Board } from '../../models/board.model';
import { FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatInput } from "@angular/material/input";
import { MatFormField, MatLabel } from "@angular/material/form-field";
import { MatListModule } from "@angular/material/list";
import { CdkDrag, CdkDropList } from "@angular/cdk/drag-drop";
import { ModelsService } from '../../services/models-service';

@Component({
  selector: 'app-board',
  imports: [MatCard, MatCardHeader, MatCardContent, TaskComponent, MatCardTitle, MatIcon, MatCardActions, MatDivider, MatListModule, MatIconButton, MatTooltip, ReactiveFormsModule, MatInput, MatFormField, MatLabel],
  templateUrl: './board-component.html',
  styleUrl: './board-component.scss',
})
export class BoardComponent implements OnInit {
  private _nextNewTaskId = -1;
  private _snackbar = inject(MatSnackBar);
  private _api = inject(Api);
  private _modelsService = inject(ModelsService);
  
  board = model.required<Board>();
  isBoardPublished = computed(() => Number(this.board().id) > 0);
  onBoardDelete = output();
  
  tasks: Task[] = [];
  
  titleFormControl = new FormControl('', [Validators.required, TaskComponent.forbiddenPatternValidator(/^\s+$/)]);

  
  ngOnInit() {
    this._initFormControl();
    
    this.board().tasks.forEach(apiTask => {
      const appTask: Task = { ...apiTask, IsEditable: false }
      
      this.tasks.push(appTask);
    });

    this._modelsService.taskMove$.subscribe(tmEvent => {
      const boardId = this.board().id;

      if (boardId === tmEvent.newBoardId) {
        this.tasks.push(tmEvent.task);
        this.tasks.sort((a, b) => Number(a.id) - Number(b.id));
      }

      if (boardId === tmEvent.oldBoardId) {
        this.tasks = this.tasks.filter(t => t.id != tmEvent.task.id)
      }
    });
  }
  
  private _initFormControl() {
    this.titleFormControl.setValue(this.board().title);
  }

  addNewTask() {
    this.tasks.push({ boardId: this.board().id, deadLineAt: null, IsEditable: true, id: this._nextNewTaskId--, title: '' })
  }
  
  deleteTask(task: Task) {
    this.tasks = this.tasks.filter(t => t != task);
  }

  onEditBoardClick() {
    this._initFormControl();

    this.board().IsEditable = true;
  }

  onEditBoardCancel() {
    if (!this.isBoardPublished()) {
      this.onBoardDelete.emit();
    }

    else {
      this.board().IsEditable = false;
    }
  }

  onSaveBoardClick() {
    if (this.titleFormControl.invalid || this.titleFormControl.value === null) {
      this._snackbar.open("Can't save board in this state", undefined, { duration: 1000 })
      return;
    }

    if (!this.isBoardPublished()) {
      this._api.invoke(createBoard, { body: { title: this.titleFormControl.value, tasks: this.board().tasks } })
        .then(respBoard => {
          this.board.update(board => { return { ...board, ...respBoard, IsEditable: false  } })
        })
        .catch(() => this.onNetworkError())
    }

    else {
      this._api.invoke(updateBoard, { id: Number(this.board().id), body: { id: this.board().id, title: this.titleFormControl.value, tasks: this.board().tasks } })
        .then(respBoard => {
          this.board.update(board => { return { ...board, ...respBoard, IsEditable: false  } })
        })
        .catch(() => this.onNetworkError())
    }
  }

  onNetworkError() {
    this._snackbar.open("Network error", undefined, { duration: 1000 });
  }
}