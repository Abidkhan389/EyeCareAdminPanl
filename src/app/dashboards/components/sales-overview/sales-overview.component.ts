import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { NgApexchartsModule } from 'ng-apexcharts';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { ChartOptions } from '../../models/chart-options';
import { WelcomeService } from '../../services/welcom/welcome.service';

@Component({
  selector: 'app-sales-overview',
  imports: [NgApexchartsModule, MatCardModule],
  templateUrl: './sales-overview.component.html',
  styleUrl: './sales-overview.component.scss',
})
export class AppSalesOverviewComponent implements OnInit {
  private readonly welcomeService = inject(WelcomeService);

  protected readonly totalPatientFeeSum = signal<number | null>(null);

  protected readonly salesoverviewChart: ChartOptions = {
    series: [50, 80, 30],
    chart: {
      type: 'radialBar',
      height: 230,
      fontFamily: 'inherit',
      foreColor: '#adb0bb',
    },
    plotOptions: {
      radialBar: {
        inverseOrder: false,
        startAngle: 0,
        endAngle: 270,
        hollow: {
          margin: 1,
          size: '40%',
        },
        dataLabels: {
          show: false,
        },
      },
    },
    legend: {
      show: false,
    },
    stroke: { width: 1, lineCap: 'round' },
    tooltip: {
      enabled: false,
      fillSeriesColor: false,
    },
    colors: ['rgba(99, 91, 255, 1)', '#16cdc7', 'rgba(255, 102, 146, 1)'],
  };

  ngOnInit(): void {
    this.welcomeService.lastWeekPatientWithFeeSum().subscribe({
      next: (result) => {
        if (result.success && result.data) {
          this.totalPatientFeeSum.set(result.data.patientFeeCount);
        }
      },
      error: () => showErrorMessage(ResultMessages.serverError),
    });
  }
}
