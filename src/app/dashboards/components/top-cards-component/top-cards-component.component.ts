import { Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { TranslatePipe } from '@ngx-translate/core';

interface TopCard {
  id: number;
  icon: string;
  color: string;
  title: string;
  subtitle: string;
}

/**
 * Row of summary cards on the home page. The API has no endpoint for them yet (the old loader
 * called routes that do not exist and was never started), so the row stays empty.
 */
@Component({
  selector: 'app-top-cards-component',
  imports: [MatButtonModule, MatCardModule, TranslatePipe],
  templateUrl: './top-cards-component.component.html',
  styleUrl: './top-cards-component.component.scss',
})
export class AppTopCardsComponentComponent {
  protected readonly topcards = signal<TopCard[]>([]);
}
