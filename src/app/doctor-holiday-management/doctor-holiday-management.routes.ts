import { Routes } from '@angular/router';
import { DoctorHolidaysListComponent } from './Components/doctor-holidays-list/doctor-holidays-list.component';
import { doctorHolidayManagementComponents } from './doctorHolidayManagement.components';

export const DoctorHolidayManagementRoutes: Routes = [
  {
    path: '',
    component: doctorHolidayManagementComponents,
    children: [
      {
        path: '',
        component: DoctorHolidaysListComponent,
      },
    ],
  },
];
