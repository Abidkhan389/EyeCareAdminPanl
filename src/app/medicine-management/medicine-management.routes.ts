import { Routes } from '@angular/router';

import { MedicineListComponent } from './Components/medicine-list/medicine-list.component';
import { ViewMedicineComponent } from './Components/view-medicine/view-medicine.component';
import { medicineManagementComponent } from './medicineManagement.component';

export const MedicineManagementRoutes: Routes = [
  {
    path: '',
    component: medicineManagementComponent,
    children: [
      {
        path: '',
        component: MedicineListComponent,
      },
      {
        path: 'view/:id',
        component: ViewMedicineComponent,
        data: {
          title: 'Medicine',
          urls: [
            { title: 'Dashboard', url: '/medicine' },
            { title: 'Medicine' },
          ],
        },
      },
    ],
  },
];
