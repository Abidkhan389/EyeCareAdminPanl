import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { NgApexchartsModule } from 'ng-apexcharts';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { ChartOptions } from '../../models/chart-options';
import { WelcomeService } from '../../services/welcom/welcome.service';

@Component({
  selector: 'app-projects',
  imports: [NgApexchartsModule, MatCardModule],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
})
export class AppProjectsComponent implements OnInit {
  private readonly welcomeService = inject(WelcomeService);

  protected readonly totalPatientFeeSum = signal<number | null>(null);

  protected readonly projectsChart: ChartOptions = {
    series: [
      {
        name: '',
        color: '#ffffff',
        data: [3, 5, 5, 7, 6, 5, 3, 5, 3],
      },
    ],
    chart: {
      type: 'bar',
      fontFamily: "'Plus Jakarta Sans', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: {
        show: false,
      },
      height: 46,
      sparkline: {
        enabled: true,
      },
      group: 'sparklines',
    },
    colors: ['#ffffff'],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '55%',
        borderRadius: 4,
      },
    },
    tooltip: {
      theme: 'dark',
      x: {
        show: false,
      },
    },
  };

  ngOnInit(): void {
    this.welcomeService.allPatientWithFeeCount().subscribe({
      next: (result) => {
        if (result.success && result.data) {
          this.totalPatientFeeSum.set(result.data.patientFeeCount);
        }
      },
      error: () => showErrorMessage(ResultMessages.serverError),
    });
  }
}
