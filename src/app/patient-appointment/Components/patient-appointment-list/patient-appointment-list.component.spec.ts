import { HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';
import { of } from 'rxjs';

import { APIPaths } from 'src/app/_common/constant';
import { SessionService } from 'src/app/core/session/session.service';
import { PatientAppointmentRow } from '../../models/patient-appointment.models';
import { PatientAppointmentPaths } from '../../Services/patient-appointment.service';
import { provideAppTesting } from '../../../../testing/app-testing';
import { AddEditPatientAppointmentComponent } from './add-edit-patient-appointment/add-edit-patient-appointment.component';
import { PatientAppointmentListComponent } from './patient-appointment-list.component';
import { PatientDiscountComponent } from './patient-discount/patient-discount.component';

const row = (over: Partial<PatientAppointmentRow> = {}): PatientAppointmentRow => ({
  serialNo: 1,
  patientId: 'p1',
  doctorId: 'd1',
  firstName: 'Ali',
  lastName: 'Khan',
  gender: 'Male',
  doctorName: 'Dr Sara',
  appointmentTime: '2030-01-07T00:00:00',
  patientPhoneNumber: '03001234567',
  city: 'Lahore',
  cnic: '35201-1234567-1',
  status: 1,
  checkUpStatus: 0,
  timeSlot: '09:00 AM',
  ...over,
});

describe('PatientAppointmentListComponent', () => {
  let component: PatientAppointmentListComponent;
  let fixture: ComponentFixture<PatientAppointmentListComponent>;
  let http: HttpTestingController;
  let popup: jasmine.Spy;

  const listRequests = () => http.match((r) => r.url === PatientAppointmentPaths.getAll);
  const answerList = (req: TestRequest, rows: PatientAppointmentRow[], totalCount = rows.length) =>
    req.flush({ success: true, message: '', data: { totalCount, dataList: rows } });
  const create = (rows: PatientAppointmentRow[] = [row()]) => {
    fixture = TestBed.createComponent(PatientAppointmentListComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    answerList(http.expectOne(PatientAppointmentPaths.getAll), rows);
    fixture.detectChanges();
  };
  const bodyRows = () => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tr[mat-row]'));
  const fakeDialog = (result: boolean | undefined) => {
    const open = spyOn(TestBed.inject(MatDialog), 'open').and.returnValue({ afterClosed: () => of(result) } as unknown as MatDialogRef<unknown>);
    return open;
  };

  beforeEach(async () => {
    localStorage.clear();
    popup = spyOn(Swal, 'fire').and.resolveTo({} as SweetAlertResult);
    await TestBed.configureTestingModule({
      imports: [PatientAppointmentListComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
  });
  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('should create', () => {
    create();
    expect(component).toBeTruthy();
  });

  describe('loading the list', () => {
    it('asks for the first page with the default paging and renders a row per appointment', () => {
      fixture = TestBed.createComponent(PatientAppointmentListComponent);
      http = TestBed.inject(HttpTestingController);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const req = http.expectOne(PatientAppointmentPaths.getAll);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        start: 0, limit: 5, sort: '', order: 'ASC', search: null,
        firstName: '', lastName: '', city: '', cnic: '', mobileNumber: '', appoitmentDate: null,
      });
      expect(component.loading()).toBeTrue();
      answerList(req, [row(), row({ patientId: 'p2', serialNo: 2, firstName: 'Zara', cnic: '35202-7654321-2' })]);
      fixture.detectChanges();

      expect(component.loading()).toBeFalse();
      expect(component.count()).toBe(2);
      const rows = bodyRows();
      expect(rows.length).toBe(2);
      expect(rows[0].textContent).toContain('Ali');
      expect(rows[0].textContent).toContain('35201-1234567-1');
      expect(rows[0].textContent).toContain('2030-01-07');
      expect(rows[1].textContent).toContain('Zara');
    });

    it('shows "No data found." for an empty answer', () => {
      create([]);
      expect(bodyRows().length).toBe(0);
      expect(fixture.nativeElement.textContent).toContain('No data found.');
    });

    it('shows a retry snackbar and stops loading when the request fails', () => {
      fixture = TestBed.createComponent(PatientAppointmentListComponent);
      http = TestBed.inject(HttpTestingController);
      component = fixture.componentInstance;
      const snackBar = spyOn(TestBed.inject(MatSnackBar), 'open');
      fixture.detectChanges();
      http.expectOne(PatientAppointmentPaths.getAll).flush('boom', { status: 500, statusText: 'Server Error' });
      expect(snackBar).toHaveBeenCalledWith('Failed to load patient Appointment data.', 'Retry', jasmine.objectContaining({ duration: 5000 }));
      expect(component.loading()).toBeFalse();
    });
  });

  describe('search, sort and paging', () => {
    beforeEach(() => create());

    it('submits the advanced-search fields and goes back to the first row', () => {
      component.form.patchValue({ firstName: 'Al', city: 'Lahore', mobileNumber: '0300' });
      component.onPaginate({ pageIndex: 2, pageSize: 5, length: 40 });
      answerList(http.expectOne(PatientAppointmentPaths.getAll), []);

      component.onSubmit();
      const req = http.expectOne(PatientAppointmentPaths.getAll);
      expect(req.request.body).toEqual(jasmine.objectContaining({ start: 0, firstName: 'Al', city: 'Lahore', mobileNumber: '0300' }));
      answerList(req, []);
    });

    it('turns the chosen date into a local ISO date-time and leaves the form field alone', () => {
      component.form.patchValue({ appoitmentDate: '2030-01-07T10:30' });
      component.onSubmit();
      const req = http.expectOne(PatientAppointmentPaths.getAll);
      const expected = new Date('2030-01-07T10:30');
      expected.setMinutes(expected.getMinutes() - expected.getTimezoneOffset());
      expect(req.request.body.appoitmentDate).toBe(expected.toISOString());
      expect(component.form.controls.appoitmentDate.value).toBe('2030-01-07T10:30');
      answerList(req, []);
    });

    it('sends null for an unreadable date', () => {
      component.form.patchValue({ appoitmentDate: 'not a date' });
      component.onSubmit();
      const req = http.expectOne(PatientAppointmentPaths.getAll);
      expect(req.request.body.appoitmentDate).toBeNull();
      answerList(req, []);
    });

    it('sorts on the server by the clicked column', () => {
      component.onSort({ active: 'firstName', direction: 'desc' });
      const req = http.expectOne(PatientAppointmentPaths.getAll);
      expect(req.request.body).toEqual(jasmine.objectContaining({ sort: 'firstName', order: 'desc', start: 0 }));
      answerList(req, []);
    });

    it('asks for the right page when the paginator moves', () => {
      component.onPaginate({ pageIndex: 3, pageSize: 10, length: 100 });
      const req = http.expectOne(PatientAppointmentPaths.getAll);
      expect(req.request.body).toEqual(jasmine.objectContaining({ start: 30, limit: 10 }));
      expect(component.pageSize()).toBe(10);
      answerList(req, []);
    });

    it('reset clears the search fields and reloads', () => {
      component.form.patchValue({ firstName: 'Al', cnic: '35201' });
      component.resetTable();
      const req = http.expectOne(PatientAppointmentPaths.getAll);
      expect(req.request.body).toEqual(jasmine.objectContaining({ firstName: '', cnic: '', appoitmentDate: null }));
      answerList(req, []);
    });

    it('does not allow searching with an invalid field', () => {
      component.form.patchValue({ mobileNumber: 'abc' });
      fixture.detectChanges();
      expect(component.form.valid).toBeFalse();
      const search = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
      expect(search.disabled).toBeTrue();
    });
  });

  describe('active switch', () => {
    const statusRequest = () => http.expectOne(PatientAppointmentPaths.activeInActive);

    beforeEach(() => create());

    it('sends the new status, shows the success popup and keeps the new state', () => {
      component.updateStatus(false, component.dataSource()[0]);
      expect(component.loading()).toBeTrue();
      const req = statusRequest();
      expect(req.request.body).toEqual({ id: 'p1', status: 0 });
      req.flush({ success: true, message: 'Status updated', data: null });
      fixture.detectChanges();

      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Status updated' }));
      expect(component.dataSource()[0].status).toBe(0);
      expect(component.loading()).toBeFalse();
      // an inactive appointment loses its edit and discount buttons
      expect(fixture.nativeElement.querySelectorAll('mat-icon').length).toBeLessThan(5);
    });

    it('puts the old state back and shows the message when the server says no', () => {
      component.updateStatus(false, component.dataSource()[0]);
      statusRequest().flush({ success: false, message: 'Cannot deactivate', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Cannot deactivate' }));
      expect(component.dataSource()[0].status).toBe(1);
    });

    it('puts the old state back and shows "Internal Server Error" on an HTTP failure', () => {
      component.updateStatus(false, component.dataSource()[0]);
      statusRequest().flush('boom', { status: 500, statusText: 'Server Error' });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
      expect(component.dataSource()[0].status).toBe(1);
      expect(component.loading()).toBeFalse();
    });
  });

  describe('row actions by role', () => {
    const queueButtons = () =>
      Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('button')).filter((b) => b.textContent?.trim() === 'schedule') as HTMLButtonElement[];

    const asRole = (role: string) => {
      TestBed.inject(SessionService).save({ roles: [role], email: 'a@b.co', id: '1' });
      create();
    };

    it('a doctor can open the prescription dialog and the check-up confirmation', () => {
      asRole('Doctor');
      expect(component.isDoctor()).toBeTrue();
      expect(component.canCheckUp()).toBeTrue();
      expect(queueButtons().length).toBe(2);
      expect(queueButtons().every((b) => !b.disabled)).toBeTrue();
    });

    it('a doctor assistant may only confirm the check-up', () => {
      asRole('DoctorAssistant');
      expect(component.isDoctor()).toBeFalse();
      expect(component.canCheckUp()).toBeTrue();
      // column order in the table: the prescription icon comes before the actions column
      const [prescription, confirm] = queueButtons();
      expect(confirm.disabled).toBeFalse();
      expect(prescription.disabled).toBeTrue();
    });

    it('a receptionist gets both buttons disabled', () => {
      asRole('Receptionist');
      expect(component.canCheckUp()).toBeFalse();
      expect(queueButtons().every((b) => b.disabled)).toBeTrue();
    });

    it('an admin gets both buttons disabled (the real role names are used, not upper-case ones)', () => {
      asRole('Admin');
      expect(queueButtons().every((b) => b.disabled)).toBeTrue();
    });

    it('a checked-up patient shows a tick instead of the queue icon', () => {
      TestBed.inject(SessionService).save({ roles: ['Doctor'], email: 'a@b.co', id: '1' });
      create([row({ checkUpStatus: 1 })]);
      expect(queueButtons().length).toBe(0);
      expect(fixture.nativeElement.textContent).toContain('done');
    });
  });

  describe('dialogs and navigation', () => {
    beforeEach(() => create());

    it('Add New opens the appointment dialog and reloads only when something was saved', () => {
      const open = fakeDialog(true);
      component.AddEdit();
      expect(open).toHaveBeenCalledWith(AddEditPatientAppointmentComponent, jasmine.objectContaining({ width: '60%', disableClose: true, data: { patientId: undefined } }));
      answerList(http.expectOne(PatientAppointmentPaths.getAll), []);
    });

    it('Edit passes the patient id and does not reload when the dialog was cancelled', () => {
      const open = fakeDialog(undefined);
      component.AddEdit('p1');
      expect(open).toHaveBeenCalledWith(AddEditPatientAppointmentComponent, jasmine.objectContaining({ data: { patientId: 'p1' } }));
      expect(listRequests().length).toBe(0);
    });

    it('the discount dialog gets the patient, doctor and name and reloads after saving', () => {
      const open = fakeDialog(true);
      component.applyDiscount(row());
      expect(open).toHaveBeenCalledWith(PatientDiscountComponent, jasmine.objectContaining({
        width: '90%',
        data: { patientId: 'p1', doctorId: 'd1', firstName: 'Ali', lastName: 'Khan' },
      }));
      answerList(http.expectOne(PatientAppointmentPaths.getAll), []);
    });

    it('saving a prescription from the list moves on to the history screen', () => {
      fakeDialog(true);
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      component.patientAppointmentForDescription(row());
      expect(navigate).toHaveBeenCalledWith(['/PatientHistory']);
    });

    it('cancelling the prescription dialog stays on the list', () => {
      fakeDialog(undefined);
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      component.patientAppointmentForDescription(row());
      expect(navigate).not.toHaveBeenCalled();
    });

    it('the view button navigates to view/<patientId> relative to the list', () => {
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      component.viewPatientAppointment('p9');
      expect(navigate).toHaveBeenCalledWith(['view', 'p9'], jasmine.objectContaining({ relativeTo: jasmine.anything() }));
    });
  });

  describe('check-up confirmation', () => {
    beforeEach(() => create());
    const confirmWith = (isConfirmed: boolean) => popup.and.resolveTo({ isConfirmed } as SweetAlertResult);

    it('asks first and sends nothing when the user says no', async () => {
      confirmWith(false);
      component.patientAppointmentCheckUpConfirmation(row());
      await fixture.whenStable();
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ title: 'Confirm checkup?', confirmButtonText: 'Yes, Checked Up' }));
      http.expectNone(APIPaths.updatePatientAppointmentStatus);
    });

    it('sends the patient and doctor ids once confirmed and reloads the list on success', async () => {
      confirmWith(true);
      component.patientAppointmentCheckUpConfirmation(row());
      await fixture.whenStable();
      const req = http.expectOne(APIPaths.updatePatientAppointmentStatus);
      expect(req.request.body).toEqual({ patientId: 'p1', doctorId: 'd1' });
      req.flush({ success: true, message: 'ok', data: null });
      answerList(http.expectOne(PatientAppointmentPaths.getAll), []);
    });

    it('shows the server message and does not reload when it fails', async () => {
      confirmWith(true);
      component.patientAppointmentCheckUpConfirmation(row());
      await fixture.whenStable();
      http.expectOne(APIPaths.updatePatientAppointmentStatus).flush({ success: false, message: 'Already checked', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Already checked' }));
      expect(listRequests().length).toBe(0);
      expect(component.loading()).toBeFalse();
    });

    it('shows a snackbar when the request fails', async () => {
      confirmWith(true);
      const snackBar = spyOn(TestBed.inject(MatSnackBar), 'open');
      component.patientAppointmentCheckUpConfirmation(row());
      await fixture.whenStable();
      http.expectOne(APIPaths.updatePatientAppointmentStatus).flush('boom', { status: 500, statusText: 'Server Error' });
      expect(snackBar).toHaveBeenCalledWith('Failed to update patient appointment status.', 'Retry', jasmine.anything());
    });
  });
});
