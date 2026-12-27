import { ApexOptions } from 'ng-apexcharts';

/** ApexCharts options where the two things every chart must have are guaranteed. */
export type ChartOptions = ApexOptions & Required<Pick<ApexOptions, 'series' | 'chart'>>;
