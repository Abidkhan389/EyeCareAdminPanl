import { Routes } from '@angular/router';
import { DoctorHolidaysListComponent } from './Components/doctor-holidays-list/doctor-holidays-list.component';
import { DoctorHolidayManagementComponent } from './doctor-holiday-management.component';

export const DoctorHolidayManagementRoutes: Routes = [
  {
    path: '',
    component: DoctorHolidayManagementComponent,
    children: [
      {
        path: '',
        component: DoctorHolidaysListComponent,
      },
    ],
  },
];

