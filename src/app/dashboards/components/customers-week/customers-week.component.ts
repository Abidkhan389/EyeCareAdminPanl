import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { TranslatePipe } from '@ngx-translate/core';
import { TablerIconComponent } from 'angular-tabler-icons';
import { NgApexchartsModule } from 'ng-apexcharts';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { ChartOptions } from '../../models/chart-options';
import { WelcomeService } from '../../services/welcom/welcome.service';

/** "Month DD - Month DD" for the Monday-to-Sunday week that contains `today` (UTC). */
export function weekRange(today: Date): string {
  const firstDay = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - ((today.getUTCDay() + 6) % 7)),
  );
  const lastDay = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), firstDay.getUTCDate() + 6));
  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', { month: 'long', day: '2-digit', timeZone: 'UTC' });
  return `${formatDate(firstDay)} - ${formatDate(lastDay)}`;
}

@Component({
  selector: 'app-customers-week',
  imports: [NgApexchartsModule, MatCardModule, TranslatePipe, TablerIconComponent],
  templateUrl: './customers-week.component.html',
  styleUrl: './customers-week.component.scss',
})
export class AppCustomersWeekComponent implements OnInit {
  private readonly welcomeService = inject(WelcomeService);

  protected readonly currentWeekRange = weekRange(new Date());
  protected readonly currentWeekData = signal<number | null>(null);
  protected readonly lastWeekData = signal<number | null>(null);

  protected readonly customersweekChart: ChartOptions = {
    series: [
      {
        name: 'April 07 ',
        data: [0, 20, 15, 19, 14, 25, 30],
      },
      {
        name: 'Last Week',
        data: [0, 8, 19, 13, 26, 16, 25],
      },
    ],
    chart: {
      type: 'area',
      fontFamily: 'inherit',
      foreColor: '#adb0bb',
      height: 100,
      sparkline: {
        enabled: true,
      },
      group: 'sparklines',
    },
    colors: ['rgb(99, 91, 255)', '#dddbff'],
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 0,
        inverseColors: false,
        opacityFrom: 0.05,
        opacityTo: 0,
        stops: [20, 180],
      },
    },
    markers: {
      size: 0,
    },
    tooltip: {
      enabled: false,
    },
  };

  ngOnInit(): void {
    this.welcomeService.lastTwoWeekPatientCount().subscribe({
      next: (result) => {
        if (result.success && result.data) {
          this.currentWeekData.set(result.data.lastWeekPatientCount);
          this.lastWeekData.set(result.data.secondLastWeekPatientCount);
        }
      },
      error: () => showErrorMessage(ResultMessages.serverError),
    });
  }
}
