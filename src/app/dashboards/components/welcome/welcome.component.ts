import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { SessionService } from '../../../core/session/session.service';
import { WelcomeService } from '../../services/welcom/welcome.service';

@Component({
  selector: 'app-welcome',
  imports: [MatCardModule],
  templateUrl: './welcome.component.html',
  styleUrl: './welcome.component.scss',
})
export class AppWelcomeComponent implements OnInit {
  private readonly welcomeService = inject(WelcomeService);
  protected readonly session = inject(SessionService);

  protected readonly currentMonthCount = signal<number | null>(null);
  protected readonly currentWeekCount = signal<number | null>(null);

  ngOnInit(): void {
    this.welcomeService.getCurrentWeekAndMonthCount().subscribe({
      next: (result) => {
        if (result.success && result.data) {
          this.currentMonthCount.set(result.data.currentMonthPatientCount);
          this.currentWeekCount.set(result.data.currentWeekPatientCount);
        }
      },
      error: () => showErrorMessage(ResultMessages.serverError),
    });
  }
}
