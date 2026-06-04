import { BoardFull } from "../api/models";

export interface Board extends BoardFull {
  IsEditable: boolean;
}