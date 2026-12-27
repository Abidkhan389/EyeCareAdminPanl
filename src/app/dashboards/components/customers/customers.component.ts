import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { NgApexchartsModule } from 'ng-apexcharts';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { ChartOptions } from '../../models/chart-options';
import { WelcomeService } from '../../services/welcom/welcome.service';

@Component({
  selector: 'app-customers',
  imports: [NgApexchartsModule, MatCardModule],
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.scss',
})
export class AppCustomersComponent implements OnInit {
  private readonly welcomeService = inject(WelcomeService);

  protected readonly totalPatient = signal<number | null>(null);

  protected readonly customerChart: ChartOptions = {
    series: [
      {
        name: '',
        color: '#16cdc7',
        data: [36, 45, 31, 47, 38, 43],
      },
    ],
    chart: {
      type: 'area',
      fontFamily: "'Plus Jakarta Sans', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: {
        show: false,
      },
      height: 70,
      sparkline: {
        enabled: true,
      },
      group: 'sparklines',
    },
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    fill: {
      colors: ['#16cdc7'],
      type: 'solid',
      opacity: 0.05,
    },
    markers: {
      size: 0,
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
          this.totalPatient.set(result.data.patientCount);
        }
      },
      error: () => showErrorMessage(ResultMessages.serverError),
    });
  }
}
