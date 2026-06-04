import {MatMenuModule} from '@angular/material/menu';
import { Component, inject, model, OnInit, output } from '@angular/core';
import { MarkdownComponent } from "ngx-markdown";
import { DatePipe, JsonPipe } from "@angular/common";
import { Task } from '../../models/task.model';
import { MatFormField, MatLabel } from "@angular/material/form-field";
import { MatInput } from "@angular/material/input";
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from "@angular/forms";
import { MatSnackBar } from '@angular/material/snack-bar';
import { Api } from '../../api/api';
import { createTask, deleteTask, updateTask } from '../../api/functions';
import { MatIconButton } from "@angular/material/button";
import { MatTooltip } from "@angular/material/tooltip";
import { MatIcon } from "@angular/material/icon";
import { ModelsService } from '../../services/models-service';

@Component({
  selector: 'app-task-component',
  imports: [MarkdownComponent, DatePipe, MatFormField, MatLabel, MatInput, ReactiveFormsModule, MatIconButton, MatTooltip, MatIcon, MatMenuModule, JsonPipe],
  templateUrl: './task-component.html',
  styleUrl: './task-component.scss',
  providers: [DatePipe]
})
export class TaskComponent implements OnInit {
  task = model.required<Task>();
  onTaskDelete = output();
  
  private _snackbar = inject(MatSnackBar);
  private _api = inject(Api);
  private _modelsService = inject(ModelsService);

  boardIdToTitle: Map<number, string> = new Map();
  
  editableTaskFormGroup: FormGroup = new FormGroup({
    'title': new FormControl('', [Validators.required, TaskComponent.forbiddenPatternValidator(/^\s+$/)]),
    'deadLineAt': new FormControl('')
  });
  
  constructor(private _datePipe: DatePipe) { }
  
  ngOnInit(): void {
    this.initFormGroupValues();
  }
  
  private initFormGroupValues() {
    const deadlineAt = this._dateTimeOffsetToDateTimeLocal(this.task().deadLineAt);
    this.editableTaskFormGroup.setValue({ title: this.task().title, deadLineAt: deadlineAt });
  }

  // backend returns date in dateTimeOffset format:
  // yyyy-MM-ddTHH:mm:ss+hours_offset:minutes_offset
  private _dateTimeOffsetToDateTimeLocal(dateTimeOffset: string | null) {
    return this._datePipe.transform(dateTimeOffset, 'yyyy-MM-ddTHH:mm');
  }

  private _dateTimeLocalToDateTimeOffset(dateTimeLocal: string): string {
    return new Date(dateTimeLocal).toISOString()
  }
  
  public static forbiddenPatternValidator(nameRe: RegExp): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const forbidden = nameRe.test(control.value);
      return forbidden ? { forbiddenPattern: { value: control.value } } : null;
    };
  }

  onTaskEdit() {
    this.initFormGroupValues();
    this.task().IsEditable = true;
  }
  
  onTaskEditCancel() {
    if (Number(this.task().id) < 0) {
      this.onTaskDelete.emit();
    }
    
    else {
      this.task().IsEditable = false;
    }
  }

  deleteTask() {
    if (Number(this.task().id) >= 0) {
      this._api.invoke(deleteTask, { id: Number(this.task().id) })
        .then(() => this.onTaskDelete.emit())
        .catch(() => this.onNetworkError());
    }

    else {
      this.onTaskDelete.emit()
    }
  }

  onTaskMoveClick(newBoardId: string | number) {
    this._api.invoke(updateTask, { body: { boardId: newBoardId, title: this.task().title, deadLineAt: this.task().deadLineAt, id: this.task().id }, id: Number(this.task().id) })
      .then(respTask => {
        this._modelsService.taskMove$.next({ task: {...respTask, IsEditable: false}, oldBoardId: Number(this.task().boardId), newBoardId: Number(respTask.boardId) });
      });
  }
  
  onSaveTaskClick() {
    if (this.editableTaskFormGroup.invalid) {
      this._snackbar.open("Can't save task in this state", undefined, { duration: 1000 })
      return;
    }

    const formDeadLineAt = this.editableTaskFormGroup.value['deadLineAt'] as string;

    const deadLineAt = formDeadLineAt.length == 0
      ? null
      : this._dateTimeLocalToDateTimeOffset(formDeadLineAt);

    if (Number(this.task().id) < 0) {
      this._api.invoke(createTask, { body: { boardId: this.task().boardId, title: this.editableTaskFormGroup.value['title'], deadLineAt: deadLineAt } })
        .then((respTask) => {
          this.task.update(task => { return {...task, ...respTask}});
          this.task().IsEditable = false;
        })
        .catch(() => this.onNetworkError())
    }

    else {
      this._api.invoke(updateTask, { body: { boardId: this.task().boardId, title: this.editableTaskFormGroup.value['title'], deadLineAt: deadLineAt, id: this.task().id }, id: Number(this.task().id) })
        .then((respTask) => {
          this.task.update(task => { return {...task, ...respTask}});
          this.task().IsEditable = false;
        })
        .catch(() => this.onNetworkError())
    }
  }

  onMoveMenuClick() {
    this.boardIdToTitle.clear();

    this._modelsService.userBoards().forEach(b => this.boardIdToTitle.set(Number(b.id), b.title));
  }

  onNetworkError() {
    this._snackbar.open("Network error", undefined, { duration: 1000 });
  }
}
