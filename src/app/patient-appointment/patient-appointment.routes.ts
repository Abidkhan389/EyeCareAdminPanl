import { Routes } from '@angular/router';
import { patientAppointmentManagementComponent } from './patientAppointmentManagement.component';
import { PatientAppointmentListComponent } from './Components/patient-appointment-list/patient-appointment-list.component';
import { ViewPatientAppointmentComponent } from './Components/view-patient-appointment/view-patient-appointment.component';



export const PatientAppointmentRoutes: Routes = [
  {
    path: '',
    component: patientAppointmentManagementComponent,
    children: [
      {
        path: '',
        component: PatientAppointmentListComponent,
      },
      {
        path: 'view/:id',
        component: ViewPatientAppointmentComponent,
        data: {
          title: 'PatientAppointment',
          urls: [
            { title: 'Dashboard', url: '/patientAppointment' },
            { title: 'PatientAppointment' },
          ],
        },
      },
    ],
  },
];
