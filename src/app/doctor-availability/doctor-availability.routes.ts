import { Routes } from '@angular/router';
import { DoctorAvailabilityManagementComponent } from './doctor-availability-management.component';
import { ViewDoctorAvailabilityComponent } from './Components/view-doctor-availability/view-doctor-availability.component';
import { DoctorAvailabilityListComponent } from './Components/doctor-availability-list/doctor-availability-list.component';

export const DoctorAvailabilityRoutes: Routes = [
  {
    path: '',
    component: DoctorAvailabilityManagementComponent,
    children: [
      {
        path: '',
        component: DoctorAvailabilityListComponent,
      },
      {
        path: 'view/:id',
        component: ViewDoctorAvailabilityComponent,
        data: {
          title: 'DoctorAvailability',
          urls: [
            { title: 'Dashboard', url: '/doctorAvailability' },
            { title: 'DoctorAvailability' },
          ],
        },
      },
    ],
  },
];
