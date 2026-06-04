import { KanbanTaskFull } from "../api/models";

export interface Task extends KanbanTaskFull {
  IsEditable: boolean;
}