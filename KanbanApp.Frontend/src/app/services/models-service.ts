import { Injectable, Signal, signal } from '@angular/core';
import { Board } from '../models/board.model';
import { Task } from '../models/task.model';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ModelsService {
  taskMove$ = new Subject<TaskMoveEvent>();

  userBoards = signal<Board[]>([]);
}

interface TaskMoveEvent {
  task: Task;
  oldBoardId: number;
  newBoardId: number;
}