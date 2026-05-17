import { Component, input } from '@angular/core';
import { MatCard, MatCardHeader, MatCardContent, MatCardTitle } from "@angular/material/card";
import { BoardFull } from '../../api/models';
import { TaskComponent } from "../task-component/task-component";

@Component({
  selector: 'app-board',
  imports: [MatCard, MatCardHeader, MatCardContent, TaskComponent, MatCardTitle],
  templateUrl: './board-component.html',
  styleUrl: './board-component.scss',
})
export class BoardComponent {
  board = input.required<BoardFull>();
}
