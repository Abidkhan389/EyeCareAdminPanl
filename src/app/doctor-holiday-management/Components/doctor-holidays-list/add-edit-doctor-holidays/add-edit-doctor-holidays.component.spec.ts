import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { APIPaths, ResultMessages } from 'src/app/_common/constant';
import { SessionService } from 'src/app/core/session/session.service';
import { provideAppTesting } from 'src/testing/app-testing';
import { AddEditDoctorHolidaysComponent } from './add-edit-doctor-holidays.component';

const doctors = [
  { id: 'd-1', userName: 'Dr A', fee: 1000 },
  { id: 'd-2', userName: 'Dr B', fee: 2000 },
];

/** What the component posts for a local calendar day: UTC midnight of that day. */
const isoOfLocalDay = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString();

describe('AddEditDoctorHolidaysComponent', () => {
  let fixture: ComponentFixture<AddEditDoctorHolidaysComponent>;
  let component: AddEditDoctorHolidaysComponent;
  let http: HttpTestingController;
  let dialogRef: { close: jasmine.Spy };
  let fire: jasmine.Spy;

  async function setup(user: { id: string; roles: string[] }, data: { doctorHolidayId?: string } = {}) {
    dialogRef = { close: jasmine.createSpy('close') };
    await TestBed.configureTestingModule({
      imports: [AddEditDoctorHolidaysComponent],
      providers: [
        ...provideAppTesting(data),
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: SessionService, useValue: { read: () => ({ ...user, userName: 'u', firstName: '', lastName: '', fullName: '', profilePicture: '' }) } },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    fixture = TestBed.createComponent(AddEditDoctorHolidaysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }
  const flushDoctors = () => {
    http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: doctors });
    fixture.detectChanges();
  };
  const saveButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button[type="submit"]');
  const fillValid = () => {
    component.DoctorHolidayForm.patchValue({
      doctorId: 'd-1',
      fromDate: new Date(2027, 0, 4),
      toDate: new Date(2027, 0, 6),
      reason: 'Medical conference',
    });
    fixture.detectChanges();
  };

  afterEach(() => http.verify());

  describe('as an admin creating a holiday', () => {
    beforeEach(async () => {
      await setup({ id: 'u-1', roles: ['Admin'] });
      flushDoctors();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('loads the doctors and may pick any of them', () => {
      expect(component.doctorList()).toEqual(doctors);
      expect(component.DoctorHolidayForm.controls.doctorId.enabled).toBeTrue();
      expect(component.DoctorHolidayForm.controls.doctorId.value).toBeNull();
      expect(component.loading()).toBeFalse();
    });

    it('titles the button "Create DoctorHoliday" and blocks saving until the form is valid', () => {
      expect(saveButton().textContent).toContain('Create DoctorHoliday');
      expect(saveButton().disabled).toBeTrue();
      fillValid();
      expect(saveButton().disabled).toBeFalse();
    });

    it('requires a reason of 4 to 150 characters', () => {
      fillValid();
      component.DoctorHolidayForm.controls.reason.setValue('abc');
      fixture.detectChanges();
      expect(saveButton().disabled).toBeTrue();
      component.DoctorHolidayForm.controls.reason.setValue('a'.repeat(151));
      fixture.detectChanges();
      expect(saveButton().disabled).toBeTrue();
      component.DoctorHolidayForm.controls.reason.setValue('abcd');
      fixture.detectChanges();
      expect(saveButton().disabled).toBeFalse();
    });

    it('does not post when the form is invalid', () => {
      component.AddEdit();
      http.expectNone(APIPaths.addEditDoctorHoliday);
    });

    it('posts the model (dates as ISO strings, no id) and closes with true after the success popup', () => {
      fillValid();
      component.AddEdit();

      const req = http.expectOne(APIPaths.addEditDoctorHoliday);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        doctorId: 'd-1',
        fromDate: isoOfLocalDay(2027, 0, 4),
        toDate: isoOfLocalDay(2027, 0, 6),
        reason: 'Medical conference',
      });
      expect(component.loading()).toBeTrue();
      req.flush({ success: true, message: 'Holiday saved', data: null });

      expect(fire).toHaveBeenCalledOnceWith(jasmine.objectContaining({ icon: 'success', text: 'Holiday saved' }));
      expect(dialogRef.close).toHaveBeenCalledWith(true);
      expect(component.loading()).toBeFalse();
    });

    it('shows the error once and stays open (not stuck loading) when the holiday conflicts', () => {
      fillValid();
      component.AddEdit();
      http.expectOne(APIPaths.addEditDoctorHoliday).flush({ success: false, message: 'Already created', data: null });

      expect(fire).toHaveBeenCalledOnceWith(jasmine.objectContaining({ icon: 'error', text: 'Already created' }));
      expect(dialogRef.close).not.toHaveBeenCalled();
      expect(component.loading()).toBeFalse();
    });

    it('limits dates to one year ahead', () => {
      component.DoctorHolidayForm.controls.toDate.setValue(new Date(component.maxDate.getTime() + 10 * 86400000));
      component.handleDateSelection('toDate');
      expect(component.DoctorHolidayForm.controls.toDate.value).toBe(component.maxDate);
    });

    it('Cancel closes the dialog without a result', () => {
      component.closeClick();
      expect(dialogRef.close).toHaveBeenCalledWith();
    });
  });

  it('lets a SuperAdmin pick any doctor too', async () => {
    await setup({ id: 'u-1', roles: ['SuperAdmin'] });
    flushDoctors();
    expect(component.DoctorHolidayForm.controls.doctorId.enabled).toBeTrue();
    expect(component.DoctorHolidayForm.controls.doctorId.value).toBeNull();
  });

  describe('as a signed-in doctor', () => {
    beforeEach(async () => {
      await setup({ id: 'd-2', roles: ['Doctor'] });
      flushDoctors();
    });

    it('pre-selects and locks the doctor to the signed-in user', () => {
      const control = component.DoctorHolidayForm.controls.doctorId;
      expect(control.value).toBe('d-2');
      expect(control.disabled).toBeTrue();
    });

    it('posts the locked doctor id', () => {
      component.DoctorHolidayForm.patchValue({ fromDate: new Date(2027, 1, 1), toDate: new Date(2027, 1, 1), reason: 'Family event' });
      fixture.detectChanges();
      expect(saveButton().disabled).toBeFalse();
      component.AddEdit();
      const req = http.expectOne(APIPaths.addEditDoctorHoliday);
      expect(req.request.body.doctorId).toBe('d-2');
      req.flush({ success: true, message: 'ok', data: null });
    });
  });

  describe('editing', () => {
    const detail = {
      doctorHolidayId: 'h-7',
      doctorId: 'd-1',
      fromDate: '2027-01-04T00:00:00',
      toDate: '2027-01-06T00:00:00',
      reason: 'Conference',
    };

    beforeEach(async () => {
      await setup({ id: 'u-1', roles: ['Admin'] }, { doctorHolidayId: 'h-7' });
      http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: doctors });
      const req = http.expectOne(APIPaths.getByIdDoctorHoliday);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ doctorHolidayId: 'h-7' });
      req.flush({ success: true, message: '', data: detail });
      fixture.detectChanges();
    });

    it('fills the form from the loaded holiday', () => {
      const value = component.DoctorHolidayForm.getRawValue();
      expect(value.doctorId).toBe('d-1');
      expect(value.reason).toBe('Conference');
      expect(value.fromDate).toBe('2027-01-04T00:00:00');
      expect(saveButton().textContent).toContain('Update DoctorHoliday');
      expect(saveButton().disabled).toBeFalse();
    });

    it('posts the changed holiday together with its id', () => {
      component.DoctorHolidayForm.controls.reason.setValue('Extended conference');
      component.AddEdit();
      const req = http.expectOne(APIPaths.addEditDoctorHoliday);
      expect(req.request.body).toEqual(
        jasmine.objectContaining({ doctorHolidayId: 'h-7', doctorId: 'd-1', reason: 'Extended conference' }),
      );
      req.flush({ success: true, message: 'Updated', data: null });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });
  });

  it('shows the not-found error and leaves the form empty when the holiday cannot be loaded', async () => {
    await setup({ id: 'u-1', roles: ['Admin'] }, { doctorHolidayId: 'gone' });
    flushDoctors();
    http.expectOne(APIPaths.getByIdDoctorHoliday).flush({ success: false, message: 'Not found', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Not found' }));
    expect(component.DoctorHolidayForm.getRawValue().reason).toBe('');
  });

  it('shows the server error text when loading the holiday fails', async () => {
    await setup({ id: 'u-1', roles: ['Admin'] }, { doctorHolidayId: 'h-7' });
    flushDoctors();
    http.expectOne(APIPaths.getByIdDoctorHoliday).flush('x', { status: 500, statusText: 'Server Error' });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: ResultMessages.serverError }));
    expect(component.loading()).toBeFalse();
  });
});
