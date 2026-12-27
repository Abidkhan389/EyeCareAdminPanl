import { Routes } from '@angular/router';
import { BlankComponent } from './layouts/blank/blank.component';
import { FullComponent } from './layouts/full/full.component';
import { AuthGuard } from './auth/auth.guard';
import { ROLES } from './shared/models/ROLES';
import { RoleGuard } from './auth/RoleGuard';

export const routes: Routes = [
  { path: '',
    component: FullComponent,
    children: [
      {
        path: '',
        redirectTo: '/starter',
        pathMatch: 'full',
        
      },
      {
        path: 'starter',
        loadChildren: () =>
          import('./pages/pages.routes').then((m) => m.PagesRoutes),
        data: {
          title: 'Starter',
          urls: [{ title: 'Starter', url: '/starter' }, { title: 'Starter' }],
           allowedRoles: [ ROLES.SuperAdmin,ROLES.Admin,ROLES.Rerecptionist,ROLES.Doctor,ROLES.DoctorAssistant],
        },
        canActivate: [AuthGuard],
      },
     
      {
        path: 'Profile',
        loadChildren: () =>
          import('./Profile/profile-setting.routes').then((m) => m.ProfileSettingRoutes),
        data: {
          title: 'Profile',
          urls: [{ title: 'Profile', url: '/Profile' }, { title: 'Profile' }],
          allowedRoles: [
            ROLES.SuperAdmin,
            ROLES.Admin,
            ROLES.Doctor,
            ROLES.Rerecptionist,ROLES.DoctorAssistant
          ],
        },
        canActivate: [AuthGuard,RoleGuard],
      },
      {
        path: 'user',
        loadChildren: () =>
          import('././user-management/user-management.routes').then((m) => m.UserManagementRoutes),
        data: {
          title: 'User',
          urls: [{ title: 'User', url: '/user' }, { title: 'User' }],
          allowedRoles: [ROLES.SuperAdmin, ROLES.Admin],
         
        },
        canActivate: [AuthGuard,RoleGuard],
      },
      {
        path: 'medicineType',
        loadChildren: () =>
            import('./medicine-type-management/medicine-type-management.routes').then((m) => m.MedicineTypeManagementRoutes),
        data: {
          title: 'MedicineType',
          urls: [{ title: 'MedicineType', url: '/medicineType' }, { title: 'MedicineType' }],
          allowedRoles: [ROLES.SuperAdmin, ROLES.Admin,ROLES.Doctor],
         
        },
        canActivate: [AuthGuard,RoleGuard],
      },
      {
        path: 'medicine',
        loadChildren: () =>
            import('./medicine-management/medicine-management.routes').then((m) => m.MedicineManagementRoutes),
        data: {
          title: 'Medicine',
          urls: [{ title: 'Medicine', url: '/medicine' }, { title: 'Medicine' }],
          allowedRoles: [ROLES.SuperAdmin, ROLES.Admin,ROLES.Doctor],
         
        },
        canActivate: [AuthGuard,RoleGuard],
      },
      {
        path: 'patientAppointment',
        loadChildren: () =>
            import('./patient-appointment/patient-appointment.routes').then((m) => m.PatientAppointmentRoutes),
        data: {
          title: 'PatientAppointment',
          urls: [{ title: 'PatientAppointment', url: '/patientAppointment' }, { title: 'PatientAppointment' }],
          allowedRoles: [ROLES.SuperAdmin, ROLES.Doctor,ROLES.Rerecptionist,ROLES.DoctorAssistant],
         
        },
        canActivate: [AuthGuard,RoleGuard],
      },
      {
        path: 'doctorAvailability',
        loadChildren: () =>
            import('./doctor-availability/doctor-availability.routes').then((m) => m.DoctorAvailabilityRoutes),
        data: {
          title: 'DoctorAvailability',
          urls: [{ title: 'DoctorAvailability'}, { title: 'DoctorAvailability' }],
          allowedRoles: [ROLES.SuperAdmin,ROLES.Admin, ROLES.Doctor],
         
        },
        canActivate: [AuthGuard,RoleGuard],
      },
      {
        path: 'PatientHistory',
        loadChildren: () =>
            import('./patient-checkup-description/patient-checkup-description.routes').then((m) => m.PatientCheckupDescriptionRoutes),
        data: {
          title: 'PatientCheckupDescription',
          urls: [{ title: 'PatientCheckupDescription'}, { title: 'PatientCheckupDescription' }],
          allowedRoles: [ROLES.SuperAdmin,ROLES.Admin, ROLES.Doctor,ROLES.Rerecptionist,ROLES.DoctorAssistant],
         
        },
        canActivate: [AuthGuard,RoleGuard],
      },
      {
        path: 'doctorHoliDay',
        loadChildren: () =>
            import('./doctor-holiday-management/doctor-holiday-management.routes').then((m) => m.DoctorHolidayManagementRoutes),
        data: {
          title: 'DoctorHoliDay',
          urls: [{ title: 'DoctorHoliDay'}, { title: 'doctorHoliDay' }],
          allowedRoles: [ROLES.SuperAdmin,ROLES.Admin, ROLES.Doctor],
         
        },
        canActivate: [AuthGuard,RoleGuard],
      },
      
    ],
  },
  {
    path: '',
    component: BlankComponent,
    children: [
      {
        path: 'authentication',
        loadChildren: () =>
          import('./pages/authentication/authentication.routes').then(
            (m) => m.AuthenticationRoutes
          ),
        data: {
          title: 'Authentication',
          urls: [
            { title: 'Authentication', url: '/authentication' },
            { title: 'Authentication' },
          ],
        },
      },
    ],
  },
  {
     path: 'signin-google',
    loadComponent: () =>
      import('../app/pages/authentication/google-callback/google-callback.component').then(
        (m) => m.GoogleCallbackComponent 
      ),
  },
  {
    path: '**',
    redirectTo: 'authentication/error',
  },
];
