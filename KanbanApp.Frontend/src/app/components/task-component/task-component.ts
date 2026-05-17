import { Component, input } from '@angular/core';
import { KanbanTaskFull } from '../../api/models';
import { MarkdownComponent } from "ngx-markdown";
import { DatePipe } from "@angular/common";

@Component({
  selector: 'app-task-component',
  imports: [MarkdownComponent, DatePipe],
  templateUrl: './task-component.html',
  styleUrl: './task-component.scss',
})
export class TaskComponent {
  task = input.required<KanbanTaskFull>();
}
