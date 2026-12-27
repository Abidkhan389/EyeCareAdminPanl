import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from '../../../../../testing/app-testing';
import { environment } from '../../../../../environments/environment';
import { APIPaths } from '../../../../_common/constant';
import { SessionService } from '../../../../core/session/session.service';
import { UserDetail } from '../../../models/user.models';
import { AddEditUserComponent, AddEditUserDialogData } from './add-edit-user.component';

const account = environment.baseUrl + 'Account';
const ROLES_LIST = [
  { id: 'r-admin', name: 'Admin' },
  { id: 'r-doctor', name: 'Doctor' },
  { id: 'r-assistant', name: 'DoctorAssistant' },
];
const DOCTORS = [{ id: 'd1', userName: 'Dr Who', fee: 1000 }];

const detail = (over: Partial<UserDetail> = {}): UserDetail => ({
  userId: 'u1',
  email: 'ali@example.com',
  firstName: 'Ali',
  lastName: 'Khan',
  mobileNumber: '03001234567',
  cnic: '3520112345671',
  city: 'Lahore',
  status: 1,
  roleId: 'r-admin',
  roleName: 'Admin',
  fee: null,
  doctorId: null,
  twoFactorEnabled: true,
  ...over,
});

describe('AddEditUserComponent', () => {
  let http: HttpTestingController;
  let fire: jasmine.Spy;
  let dialogRef: { close: jasmine.Spy };
  let fixture: ComponentFixture<AddEditUserComponent>;
  let component: AddEditUserComponent;

  const host = (): HTMLElement => fixture.nativeElement;
  const submit = () => host().querySelector('button[type=submit]') as HTMLButtonElement;

  /** Creates the dialog and answers the doctor and role requests it makes on start. */
  const create = (data: AddEditUserDialogData = {}, roles: string[] = ['Admin']) => {
    dialogRef = { close: jasmine.createSpy('close') };
    TestBed.configureTestingModule({
      imports: [AddEditUserComponent],
      providers: [
        ...provideAppTesting(data),
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: SessionService, useValue: { read: () => ({ roles }) } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    fixture = TestBed.createComponent(AddEditUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };
  const answerBoot = () => {
    http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: DOCTORS });
    http.expectOne(`${account}/GetAllRoles`).flush({ success: true, message: '', data: ROLES_LIST });
    fixture.detectChanges();
  };
  const fillValid = () => {
    component.UserForm.patchValue({
      email: 'ali@example.com', firstName: 'Ali', lastName: 'Khan', password: 'Abcd@1234',
      mobileNumber: '03001234567', cnic: '35201-1234567-1', city: 'Lahore',
    });
    component.UserForm.controls.roleId.setValue('r-admin');
    component.onRoleChange();
    fixture.detectChanges();
  };

  afterEach(() => http.verify());

  describe('creating', () => {
    beforeEach(() => {
      create();
    });

    it('should create, loading the doctors and the roles', () => {
      expect(component).toBeTruthy();
      expect(component.loading()).toBeTrue();
      expect(host().querySelector('mat-spinner')).not.toBeNull();
      answerBoot();
      expect(component.loading()).toBeFalse();
      expect(component.RolesList()).toEqual(ROLES_LIST);
      expect(component.doctorList()).toEqual(DOCTORS);
      expect(host().querySelector('mat-spinner')).toBeNull();
    });

    it('shows "Internal Server Error" when the roles cannot be loaded', () => {
      http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: [] });
      http.expectOne(`${account}/GetAllRoles`).flush('x', { status: 500, statusText: 'Server Error' });
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Internal Server Error' }));
      expect(component.loading()).toBeFalse();
    });

    it('shows the create button, disabled until the whole form is valid', () => {
      answerBoot();
      expect(submit().textContent).toContain('Create User');
      expect(submit().disabled).toBeTrue();
      fillValid();
      expect(submit().disabled).toBeFalse();
    });

    it('asks for the password on create', () => {
      answerBoot();
      fillValid();
      component.UserForm.controls.password.setValue('');
      fixture.detectChanges();
      expect(component.UserForm.controls.password.hasError('required')).toBeTrue();
      expect(submit().disabled).toBeTrue();
    });

    it('validates the CNIC, mobile number and name lengths', () => {
      answerBoot();
      const { cnic, mobileNumber, firstName } = component.UserForm.controls;
      cnic.setValue('123');
      mobileNumber.setValue('0300');
      firstName.setValue('A'.repeat(21));
      expect(cnic.invalid).toBeTrue();
      expect(mobileNumber.hasError('minlength')).toBeTrue();
      expect(firstName.hasError('maxlength')).toBeTrue();
    });

    it('formats the CNIC as XXXXX-XXXXXXX-X while typing', () => {
      answerBoot();
      const input = host().querySelector('input[formControlName=cnic]') as HTMLInputElement;
      input.value = '3520112345671';
      input.dispatchEvent(new Event('input'));
      expect(component.UserForm.controls.cnic.value).toBe('35201-1234567-1');
    });

    it('lists the loaded roles in the role select', () => {
      answerBoot();
      expect(component.RolesList().map((r) => r.name)).toEqual(['Admin', 'Doctor', 'DoctorAssistant']);
    });

    it('a Doctor role shows a required fee field', () => {
      answerBoot();
      component.UserForm.controls.roleId.setValue('r-doctor');
      component.onRoleChange();
      fixture.detectChanges();

      expect(component.isDoctor()).toBeTrue();
      expect(component.isDoctorAssistant()).toBeFalse();
      expect(host().querySelector('input[formControlName=fee]')).not.toBeNull();
      expect(component.UserForm.controls.fee.hasError('required')).toBeTrue();
      expect(component.columnClass()).toContain('col-xl-4');
    });

    it('a DoctorAssistant role shows a required doctor select', () => {
      answerBoot();
      component.UserForm.controls.roleId.setValue('r-assistant');
      component.onRoleChange();
      fixture.detectChanges();

      expect(component.isDoctorAssistant()).toBeTrue();
      expect(host().querySelector('mat-select[formControlName=doctorId]')).not.toBeNull();
      expect(component.UserForm.controls.doctorId.hasError('required')).toBeTrue();
    });

    it('any other role hides the extra fields, clears their values and needs neither', () => {
      answerBoot();
      component.UserForm.controls.roleId.setValue('r-doctor');
      component.onRoleChange();
      component.UserForm.controls.fee.setValue(500);

      component.UserForm.controls.roleId.setValue('r-admin');
      component.onRoleChange();
      fixture.detectChanges();

      expect(component.isDoctor()).toBeFalse();
      expect(host().querySelector('input[formControlName=fee]')).toBeNull();
      expect(component.UserForm.controls.fee.value).toBeNull();
      expect(component.UserForm.controls.fee.valid).toBeTrue();
      expect(component.UserForm.controls.doctorId.valid).toBeTrue();
      expect(component.columnClass()).toContain('col-xl-6');
    });

    it('saves the form, shows the message once and closes with true', () => {
      answerBoot();
      fillValid();
      submit().click();

      const req = http.expectOne(`${account}/AddEditUser`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        email: 'ali@example.com', firstName: 'Ali', lastName: 'Khan', password: 'Abcd@1234',
        mobileNumber: '03001234567', cnic: '35201-1234567-1', city: 'Lahore', roleId: 'r-admin',
        doctorId: null, fee: null, twoFactorEnabled: false,
      });
      expect(component.loading()).toBeTrue();
      req.flush({ success: true, message: 'User saved', data: null });

      expect(fire).toHaveBeenCalledTimes(1);
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'User saved', icon: 'success' }));
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('turns an empty fee into null', () => {
      answerBoot();
      fillValid();
      component.UserForm.controls.fee.setValue('' as unknown as number);
      component.AddEdit();
      expect(http.expectOne(`${account}/AddEditUser`).request.body.fee).toBeNull();
    });

    it('stays open and shows the error when the server refuses', () => {
      answerBoot();
      fillValid();
      component.AddEdit();
      http.expectOne(`${account}/AddEditUser`).flush({ success: false, message: 'Email exists', data: null });

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Email exists', icon: 'error' }));
      expect(dialogRef.close).not.toHaveBeenCalled();
      expect(component.loading()).toBeFalse();
    });

    it('stops the spinner when the save request fails', () => {
      answerBoot();
      fillValid();
      component.AddEdit();
      http.expectOne(`${account}/AddEditUser`).flush('x', { status: 500, statusText: 'Server Error' });
      expect(component.loading()).toBeFalse();
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('toggles the password visibility without bubbling the click', () => {
      answerBoot();
      const input = host().querySelector('input[formControlName=password]') as HTMLInputElement;
      expect(input.type).toBe('password');
      const event = new MouseEvent('click');
      spyOn(event, 'stopPropagation');
      component.clickEvent(event);
      fixture.detectChanges();
      expect(input.type).toBe('text');
      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('Cancel closes the dialog without a result', () => {
      answerBoot();
      (host().querySelector('.closeButtonMargin') as HTMLButtonElement).click();
      expect(dialogRef.close).toHaveBeenCalledWith();
    });

    it('hides the two-factor switch from non-SuperAdmins', () => {
      answerBoot();
      expect(component.isSuperAdmin).toBeFalse();
      expect(host().querySelector('mat-slide-toggle')).toBeNull();
    });
  });

  describe('SuperAdmin', () => {
    it('sees the two-factor switch and sends its value', () => {
      create({}, ['SuperAdmin']);
      answerBoot();
      expect(component.isSuperAdmin).toBeTrue();
      expect(host().querySelector('mat-slide-toggle')).not.toBeNull();

      fillValid();
      component.UserForm.controls.twoFactorEnabled.setValue(true);
      component.AddEdit();
      expect(http.expectOne(`${account}/AddEditUser`).request.body.twoFactorEnabled).toBeTrue();
    });
  });

  describe('editing', () => {
    const userUrl = (r: { url: string }) => r.url === `${account}/GetUserById`;
    const boot = (user: UserDetail) => {
      create({ userId: 'u1' });
      http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: DOCTORS });
      http.expectOne(`${account}/GetAllRoles`).flush({ success: true, message: '', data: ROLES_LIST });
      const req = http.expectOne(userUrl);
      expect(req.request.params.get('userId')).toBe('u1');
      req.flush({ success: true, message: '', data: user });
      fixture.detectChanges();
    };

    it('fills in the form, formats the CNIC and does not ask for a password', () => {
      boot(detail());

      const form = component.UserForm;
      expect(form.controls.firstName.value).toBe('Ali');
      expect(form.controls.email.value).toBe('ali@example.com');
      expect(form.controls.cnic.value).toBe('35201-1234567-1');
      expect(form.controls.roleId.value).toBe('r-admin');
      expect(form.controls.twoFactorEnabled.value).toBeTrue();
      expect(form.controls.password.disabled).toBeTrue();
      expect(form.valid).toBeTrue();
      expect(submit().textContent).toContain('Update User');
      expect(submit().disabled).toBeFalse();
      expect(component.loading()).toBeFalse();
    });

    it('saves with the user id and without validating the password', () => {
      boot(detail());
      component.UserForm.controls.city.setValue('Karachi');
      submit().click();

      const req = http.expectOne(`${account}/AddEditUser`);
      expect(req.request.body.id).toBe('u1');
      expect(req.request.body.city).toBe('Karachi');
      req.flush({ success: true, message: 'Updated', data: null });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('shows the fee of a doctor and requires it', () => {
      boot(detail({ roleId: 'r-doctor', roleName: 'Doctor', fee: 1500 }));
      expect(component.isDoctor()).toBeTrue();
      expect(component.UserForm.controls.fee.value).toBe(1500);
      expect(host().querySelector('input[formControlName=fee]')).not.toBeNull();
      component.UserForm.controls.fee.setValue(null);
      expect(component.UserForm.controls.fee.hasError('required')).toBeTrue();
    });

    it('shows the doctor of a doctor assistant', () => {
      boot(detail({ roleId: 'r-assistant', roleName: 'DoctorAssistant', doctorId: 'd1' }));
      expect(component.isDoctorAssistant()).toBeTrue();
      expect(component.UserForm.controls.doctorId.value).toBe('d1');
    });

    it('shows the error popup when the user cannot be found', () => {
      create({ userId: 'gone' });
      http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: [] });
      http.expectOne(`${account}/GetAllRoles`).flush({ success: true, message: '', data: ROLES_LIST });
      http.expectOne(userUrl).flush({ success: false, message: 'User not found', data: null });

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'User not found', icon: 'error' }));
      expect(component.UserForm.controls.firstName.value).toBe('');
      expect(component.loading()).toBeFalse();
    });

    it('shows "Internal Server Error" when loading the user fails', () => {
      create({ userId: 'u1' });
      http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: [] });
      http.expectOne(`${account}/GetAllRoles`).flush({ success: true, message: '', data: ROLES_LIST });
      http.expectOne(userUrl).flush('x', { status: 500, statusText: 'Server Error' });
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Internal Server Error' }));
      expect(component.loading()).toBeFalse();
    });
  });

  describe('formatCNICValue', () => {
    it('formats 13 digits and leaves shorter values as plain digits', () => {
      create();
      http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: [] });
      http.expectOne(`${account}/GetAllRoles`).flush({ success: true, message: '', data: [] });
      expect(component.formatCNICValue('35201-1234567-1')).toBe('35201-1234567-1');
      expect(component.formatCNICValue('12-34')).toBe('1234');
      expect(component.formatCNICValue('')).toBe('');
    });
  });
});
