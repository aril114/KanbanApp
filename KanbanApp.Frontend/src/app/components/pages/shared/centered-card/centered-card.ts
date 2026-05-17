import { Component, input } from '@angular/core';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from "@angular/material/card";

@Component({
  selector: 'app-centered-card',
  imports: [MatCard, MatCardHeader, MatCardTitle, MatCardContent],
  templateUrl: './centered-card.html',
  styleUrl: './centered-card.scss',
})
export class CenteredCard {
  header = input('')
}
