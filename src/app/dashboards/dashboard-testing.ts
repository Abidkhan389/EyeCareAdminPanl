import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { SessionService } from '../core/session/session.service';

/** Signs a user in (id 7, roles Admin + Doctor) before the component under test is created. */
export function signInDashboardUser(): void {
  localStorage.clear();
  TestBed.inject(SessionService).save({
    roles: ['Admin', 'Doctor'],
    email: 'ada@clinic.test',
    id: '7',
    firstName: 'Ada',
    lastName: 'Khan',
  });
}

/** Replaces the popup library so a test can see which popup was asked for, without opening one. */
export function spyOnPopup(): jasmine.Spy {
  return spyOn(Swal, 'fire').and.callFake(() => Promise.resolve({ isConfirmed: true, isDenied: false, isDismissed: false }));
}

/** The request body every dashboard query must send for `signInDashboardUser()`. */
export const DASHBOARD_BODY = { logInUserId: '7', logInUserRole: 'Admin,Doctor' };
