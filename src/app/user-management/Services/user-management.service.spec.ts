import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from 'src/testing/app-testing';
import { environment } from '../../../environments/environment';
import { UserManagementService } from './user-management.service';

const account = environment.baseUrl + 'Account';

describe('UserManagementService', () => {
  let service: UserManagementService;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(UserManagementService);
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
  });
  afterEach(() => http.verify());

  it('getAllByProc posts the paging model and returns the page', () => {
    let totalCount: number | undefined;
    service
      .getAllByProc({ start: 5, limit: 5, sort: 'firstName', order: 'asc', search: null, city: ' Lahore ' })
      .subscribe((r) => (totalCount = r.data.totalCount));

    const req = http.expectOne(`${account}/GetAllByProc`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ start: 5, limit: 5, sort: 'firstName', order: 'asc', search: null, city: 'Lahore' });
    req.flush({ success: true, message: '', data: { totalCount: 12, dataList: [] } });

    expect(totalCount).toBe(12);
    expect(fire).not.toHaveBeenCalled();
  });

  it('getAllByProc shows an error popup on a failure answer', () => {
    service.getAllByProc({ start: 0, limit: 5, sort: '', order: 'ASC' }).subscribe();
    http.expectOne(`${account}/GetAllByProc`).flush({ success: false, message: 'No users', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'No users', icon: 'error' }));
  });

  it('userActiveInActiveStatus posts id and status and shows the success message', () => {
    service.userActiveInActiveStatus({ id: 'u1', status: 0 }).subscribe();
    const req = http.expectOne(`${account}/ActiveInactive`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ id: 'u1', status: 0 });
    req.flush({ success: true, message: 'Updated', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Updated', icon: 'success' }));
  });

  it('userActiveInActiveStatus shows an error popup on a failure answer', () => {
    let success: boolean | undefined;
    service.userActiveInActiveStatus({ id: 'u1', status: 1 }).subscribe((r) => (success = r.success));
    http.expectOne(`${account}/ActiveInactive`).flush({ success: false, message: 'Cannot change', data: null });
    expect(success).toBeFalse();
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Cannot change', icon: 'error' }));
  });

  it('getUserById sends the id as the userId query parameter', () => {
    let firstName: string | undefined;
    service.getUserById('u1').subscribe((r) => (firstName = r.data.firstName));
    const req = http.expectOne((r) => r.url === `${account}/GetUserById`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('userId')).toBe('u1');
    req.flush({ success: true, message: '', data: { firstName: 'Ali' } });
    expect(firstName).toBe('Ali');
  });

  it('getUserById shows an error popup when the user is not found', () => {
    service.getUserById('nope').subscribe();
    http.expectOne((r) => r.url === `${account}/GetUserById`).flush({ success: false, message: 'User not found', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'User not found', icon: 'error' }));
  });

  it('getAllRoles gets the roles without any popup', () => {
    let roles: unknown;
    service.getAllRoles().subscribe((r) => (roles = r.data));
    const req = http.expectOne(`${account}/GetAllRoles`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: '', data: [{ id: '1', name: 'Doctor' }] });
    expect(roles).toEqual([{ id: '1', name: 'Doctor' }]);
    expect(fire).not.toHaveBeenCalled();
  });

  it('addEditUser posts the model and shows the success message', () => {
    service
      .addEditUser({
        email: 'a@b.com', firstName: ' Ali ', lastName: 'Khan', password: 'Abcd@1234', mobileNumber: '03001234567',
        cnic: '35201-1234567-1', city: 'Lahore', roleId: 'r1', doctorId: null, fee: null, twoFactorEnabled: false,
      })
      .subscribe();
    const req = http.expectOne(`${account}/AddEditUser`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.firstName).toBe('Ali');
    expect(req.request.body.roleId).toBe('r1');
    req.flush({ success: true, message: 'Saved', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Saved', icon: 'success' }));
  });

  it('addEditUser shows an error popup on a failure answer', () => {
    service
      .addEditUser({
        email: '', firstName: '', lastName: '', password: '', mobileNumber: '', cnic: '', city: '',
        roleId: null, doctorId: null, fee: null, twoFactorEnabled: false,
      })
      .subscribe();
    http.expectOne(`${account}/AddEditUser`).flush({ success: false, message: 'Email exists', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Email exists', icon: 'error' }));
  });
});
