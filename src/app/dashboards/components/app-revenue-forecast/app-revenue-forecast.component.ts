import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { TablerIconComponent } from 'angular-tabler-icons';
import { NgApexchartsModule } from 'ng-apexcharts';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { ChartOptions } from '../../models/chart-options';
import { YearlySeries } from '../../models/dashboard.models';
import { WelcomeService } from '../../services/welcom/welcome.service';

@Component({
  selector: 'app-revenue-forecast',
  imports: [NgApexchartsModule, MatCardModule, TablerIconComponent],
  templateUrl: './app-revenue-forecast.component.html',
})
export class AppRevenueForecastComponent implements OnInit {
  private readonly welcomeService = inject(WelcomeService);

  protected readonly currentYear = new Date().getFullYear();
  protected readonly previousYear = this.currentYear - 1;
  protected readonly twoYearAgo = this.currentYear - 2;

  /** Filled once the yearly series arrive; the template draws nothing before that. */
  protected readonly revenueForecastChart = signal<ChartOptions | null>(null);

  ngOnInit(): void {
    this.welcomeService.allPatientRevenueYearlyWise().subscribe({
      next: (result) => {
        if (result.success && result.data) {
          this.revenueForecastChart.set(this.buildChart(result.data));
        }
      },
      error: () => showErrorMessage(ResultMessages.serverError),
    });
  }

  private buildChart(series: YearlySeries[]): ChartOptions {
    return {
      series,
      chart: {
        type: 'area',
        fontFamily: 'inherit',
        foreColor: '#adb0bb',
        toolbar: {
          show: false,
        },
        height: 300,
        width: '100%',
        stacked: false,
        offsetX: -10,
      },
      colors: ['rgb(255, 102, 146)', '#16cdc7', 'rgb(99, 91, 255)'],
      stroke: {
        width: 2,
        curve: 'monotoneCubic',
      },
      dataLabels: {
        enabled: false,
      },
      legend: {
        show: false,
      },
      grid: {
        show: true,
        padding: {
          top: 0,
          bottom: 0,
        },
        borderColor: 'rgba(0,0,0,0.05)',
        xaxis: {
          lines: {
            show: true,
          },
        },
        yaxis: {
          lines: {
            show: true,
          },
        },
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 0,
          inverseColors: false,
          opacityFrom: 0.45,
          opacityTo: 0,
          stops: [20, 180],
        },
      },
      xaxis: {
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
        categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'],
      },
      markers: {
        strokeWidth: 2,
      },
      tooltip: {
        theme: 'dark',
        x: {
          show: false,
        },
      },
    };
  }
}
