import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { NgApexchartsModule } from 'ng-apexcharts';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { ChartOptions } from '../../models/chart-options';
import { PreviousDayPatients } from '../../models/dashboard.models';
import { WelcomeService } from '../../services/welcom/welcome.service';

interface PerformanceItem {
  id: number;
  color: string;
  icon: string;
  title: string;
  subtext: string;
}

@Component({
  selector: 'app-your-performance',
  imports: [NgApexchartsModule, MatCardModule],
  templateUrl: './your-performance.component.html',
  styleUrl: './your-performance.component.scss',
})
export class AppYourPerformanceComponent implements OnInit {
  private readonly welcomeService = inject(WelcomeService);

  protected readonly performanceLists = signal<PerformanceItem[]>([]);
  protected readonly performanceData = signal<PreviousDayPatients | null>(null);
  /** Filled once the answer arrives; the template draws nothing before that. */
  protected readonly yourperformanceChart = signal<ChartOptions | null>(null);

  ngOnInit(): void {
    this.welcomeService.previousDayPatientsRecord().subscribe({
      next: (result) => {
        if (result.success && result.data) {
          this.performanceData.set(result.data);
          this.loadChart(result.data);
        }
      },
      error: () => showErrorMessage(ResultMessages.serverError),
    });
  }

  private loadChart(data: PreviousDayPatients): void {
    this.yourperformanceChart.set({
      series: [20, 20, 20, 20, 20],
      labels: ['245', '45', '14', '78', '95'],
      chart: {
        type: 'donut',
        height: 205,
        fontFamily: 'inherit',
        foreColor: '#adb0bb',
      },
      plotOptions: {
        pie: {
          startAngle: -90,
          endAngle: 90,
          offsetY: 10,
          donut: {
            size: '90%',
          },
        },
      },
      legend: {
        show: false,
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        width: 2,
        colors: ['var(--mat-card-elevated-container-color)'],
      },
      tooltip: {
        fillSeriesColor: false,
      },
      colors: ['rgba(255, 102, 146, 1)', '#f8c20a', '#fff9e5', '#a6f7f5', '#16cdc7'],
      responsive: [
        {
          breakpoint: 1400,
          options: {
            chart: {
              height: 150,
            },
          },
        },
      ],
    });
    this.performanceLists.set([
      {
        id: 1,
        color: 'primary',
        icon: 'solar:shop-2-linear',
        title: data.previousDayPatientChecked.toString(),
        subtext: 'Checked',
      },
      {
        id: 2,
        color: 'error',
        icon: 'solar:filters-outline',
        title: data.previousDayPatientUnChecked.toString(),
        subtext: 'unChecked',
      },
      {
        id: 3,
        color: 'accent',
        icon: 'solar:pills-3-linear',
        title: data.previousDayPatientTotal.toString(),
        subtext: 'Total',
      },
    ]);
  }
}
