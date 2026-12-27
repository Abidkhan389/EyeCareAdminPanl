import { HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';
import { of } from 'rxjs';

import { PatientCheckupRow } from '../../models/patient-checkup-description.models';
import { PatientCheckupPaths } from '../../Services/patient-check-up-description.service';
import { provideAppTesting } from '../../../../testing/app-testing';
import { AddEditPatientCheckupDescriptionComponent } from './add-edit-patient-checkup-description/add-edit-patient-checkup-description.component';
import { PatientcheckupDescriptionComponent } from './patientcheckup-description.component';

const row = (over: Partial<PatientCheckupRow> = {}): PatientCheckupRow => ({
  serialNo: 1,
  prescriptionId: 'rx1',
  patientId: 'p1',
  firstName: 'Ali',
  lastName: 'Khan',
  doctorId: 'd1',
  doctorName: 'Dr Sara',
  patientCnic: '35201-1234567-1',
  patientCity: 'Lahore',
  patientPhoneNumber: '03001234567',
  plan: 'Eye drops',
  status: 1,
  appointmentDate: '2030-01-07T00:00:00',
  ...over,
});

describe('PatientcheckupDescriptionComponent', () => {
  let component: PatientcheckupDescriptionComponent;
  let fixture: ComponentFixture<PatientcheckupDescriptionComponent>;
  let http: HttpTestingController;
  let popup: jasmine.Spy;

  const listRequests = () => http.match((r) => r.url === PatientCheckupPaths.getAll);
  const answerList = (req: TestRequest, rows: PatientCheckupRow[], totalCount = rows.length) =>
    req.flush({ success: true, message: '', data: { totalCount, dataList: rows } });
  const bodyRows = () => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tr[mat-row]'));
  const fakeDialog = (result: boolean | undefined) =>
    spyOn(TestBed.inject(MatDialog), 'open').and.returnValue({ afterClosed: () => of(result) } as unknown as MatDialogRef<unknown>);

  function create(rows: PatientCheckupRow[] = [row()]) {
    fixture = TestBed.createComponent(PatientcheckupDescriptionComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    answerList(http.expectOne(PatientCheckupPaths.getAll), rows);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    popup = spyOn(Swal, 'fire').and.resolveTo({} as SweetAlertResult);
    await TestBed.configureTestingModule({
      imports: [PatientcheckupDescriptionComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
  });
  afterEach(() => http.verify());

  it('should create', () => {
    create();
    expect(component).toBeTruthy();
  });

  describe('loading the list', () => {
    it('asks for the first page and renders a row per prescription', () => {
      fixture = TestBed.createComponent(PatientcheckupDescriptionComponent);
      http = TestBed.inject(HttpTestingController);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const req = http.expectOne(PatientCheckupPaths.getAll);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        start: 0, limit: 5, sort: '', order: 'ASC', search: null,
        firstName: '', lastName: '', city: '', cnic: '', phoneNumber: '', appoitmentDate: null,
      });
      answerList(req, [row(), row({ prescriptionId: 'rx2', firstName: 'Zara', doctorName: 'Dr Omar', patientCnic: '35202-7654321-2' })]);
      fixture.detectChanges();

      expect(component.loading()).toBeFalse();
      expect(component.count()).toBe(2);
      expect(bodyRows().length).toBe(2);
      expect(bodyRows()[0].textContent).toContain('Dr Sara');
      expect(bodyRows()[0].textContent).toContain('35201-1234567-1');
      expect(bodyRows()[0].textContent).toContain('2030-01-07');
      expect(bodyRows()[1].textContent).toContain('Zara');
    });

    it('shows "No data found." for an empty answer', () => {
      create([]);
      expect(bodyRows().length).toBe(0);
      expect(fixture.nativeElement.textContent).toContain('No data found.');
    });

    it('shows a retry snackbar and stops loading when the request fails', () => {
      fixture = TestBed.createComponent(PatientcheckupDescriptionComponent);
      http = TestBed.inject(HttpTestingController);
      component = fixture.componentInstance;
      const snackBar = spyOn(TestBed.inject(MatSnackBar), 'open');
      fixture.detectChanges();
      http.expectOne(PatientCheckupPaths.getAll).flush('boom', { status: 500, statusText: 'Server Error' });
      expect(snackBar).toHaveBeenCalledWith('Failed to load patient Appointment data.', 'Retry', jasmine.objectContaining({ duration: 5000 }));
      expect(component.loading()).toBeFalse();
    });
  });

  describe('search, sort and paging', () => {
    beforeEach(() => create());

    it('submits the search fields from the first row', () => {
      component.form.patchValue({ firstName: 'Al', phoneNumber: '0300' });
      component.onSubmit();
      const req = http.expectOne(PatientCheckupPaths.getAll);
      expect(req.request.body).toEqual(jasmine.objectContaining({ start: 0, firstName: 'Al', phoneNumber: '0300' }));
      answerList(req, []);
    });

    it('sends the picked day as yyyy-MM-dd without shifting it by the time zone', () => {
      component.form.patchValue({ appoitmentDate: new Date(2030, 0, 7, 0, 30) });
      component.onSubmit();
      const req = http.expectOne(PatientCheckupPaths.getAll);
      expect(req.request.body.appoitmentDate).toBe('2030-01-07');
      expect(component.form.controls.appoitmentDate.value).toEqual(new Date(2030, 0, 7, 0, 30));
      answerList(req, []);
    });

    it('sorts on the server by the clicked column', () => {
      component.onSort({ active: 'doctorName', direction: 'asc' });
      const req = http.expectOne(PatientCheckupPaths.getAll);
      expect(req.request.body).toEqual(jasmine.objectContaining({ sort: 'doctorName', order: 'asc', start: 0 }));
      answerList(req, []);
    });

    it('asks for the right page when the paginator moves', () => {
      component.onPaginate({ pageIndex: 2, pageSize: 25, length: 100 });
      const req = http.expectOne(PatientCheckupPaths.getAll);
      expect(req.request.body).toEqual(jasmine.objectContaining({ start: 50, limit: 25 }));
      expect(component.pageSize()).toBe(25);
      answerList(req, []);
    });

    it('reset clears the fields and reloads', () => {
      component.form.patchValue({ city: 'Lahore', appoitmentDate: new Date(2030, 0, 7) });
      component.resetTable();
      const req = http.expectOne(PatientCheckupPaths.getAll);
      expect(req.request.body).toEqual(jasmine.objectContaining({ city: '', appoitmentDate: null }));
      answerList(req, []);
    });

    it('does not allow searching with an invalid field', () => {
      component.form.patchValue({ phoneNumber: 'abc' });
      fixture.detectChanges();
      expect((fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBeTrue();
    });
  });

  describe('active switch', () => {
    beforeEach(() => create());

    it('sends the new status, shows the success popup and keeps the new state', () => {
      component.updateStatus(false, component.dataSource()[0]);
      const req = http.expectOne(PatientCheckupPaths.activeInActive);
      expect(req.request.body).toEqual({ id: 'rx1', status: 0 });
      req.flush({ success: true, message: 'Updated', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Updated' }));
      expect(component.dataSource()[0].status).toBe(0);
      expect(component.loading()).toBeFalse();
    });

    it('keeps the old state and shows the message when the server says no', () => {
      component.updateStatus(false, component.dataSource()[0]);
      http.expectOne(PatientCheckupPaths.activeInActive).flush({ success: false, message: 'Not allowed', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Not allowed' }));
      expect(component.dataSource()[0].status).toBe(1);
    });

    it('keeps the old state and shows "Internal Server Error" on an HTTP failure', () => {
      component.updateStatus(false, component.dataSource()[0]);
      http.expectOne(PatientCheckupPaths.activeInActive).flush('boom', { status: 500, statusText: 'Server Error' });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
      expect(component.dataSource()[0].status).toBe(1);
      expect(component.loading()).toBeFalse();
    });

    it('an inactive prescription loses its edit and print buttons', () => {
      const icons = () => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('td mat-icon')).map((i) => i.textContent?.trim());
      expect(icons()).toEqual(['visibility', 'edit', 'print']);
      component.updateStatus(false, component.dataSource()[0]);
      http.expectOne(PatientCheckupPaths.activeInActive).flush({ success: true, message: 'ok', data: null });
      fixture.detectChanges();
      expect(icons()).toEqual(['visibility']);
    });
  });

  describe('dialogs, view and print', () => {
    beforeEach(() => create());

    it('Edit opens the prescription dialog with the row and reloads after saving', () => {
      const open = fakeDialog(true);
      const patient = row();
      component.AddEdit(patient);
      expect(open).toHaveBeenCalledWith(AddEditPatientCheckupDescriptionComponent, jasmine.objectContaining({ width: '60%', disableClose: true, data: { prescriptionObj: patient } }));
      answerList(http.expectOne(PatientCheckupPaths.getAll), []);
    });

    it('does not reload when the dialog was cancelled', () => {
      fakeDialog(undefined);
      component.AddEdit(row());
      expect(listRequests().length).toBe(0);
    });

    it('the view button navigates to view/<prescriptionId> relative to the list', () => {
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      component.viewPatientAppointment('rx9');
      expect(navigate).toHaveBeenCalledWith(['view', 'rx9'], jasmine.objectContaining({ relativeTo: jasmine.anything() }));
    });

    it('print loads the prescription for the history view and opens the preview modal', () => {
      const open = spyOn(TestBed.inject(NgbModal), 'open');
      component.printPatientCheckUpDescription('the-template', 'rx1');
      expect(component.loading()).toBeTrue();
      const req = http.expectOne(PatientCheckupPaths.getByIdForHistory);
      expect(req.request.body).toEqual({ id: 'rx1' });
      req.flush({ success: true, message: '', data: { firstName: 'Ali', lastName: 'Khan', medicine: [{ medicineName: 'Panadol', potency: '500mg', morning: true }] } });

      expect(component.loading()).toBeFalse();
      expect(component.patientAppointmentCheckUpDescription()?.firstName).toBe('Ali');
      expect(component.medicines().length).toBe(1);
      expect(open).toHaveBeenCalledWith('the-template', jasmine.objectContaining({ backdrop: 'static', keyboard: false, size: 'lg', centered: true }));
    });

    it('print shows "Internal Server Error" and opens nothing when loading fails', () => {
      const open = spyOn(TestBed.inject(NgbModal), 'open');
      component.printPatientCheckUpDescription('the-template', 'rx1');
      http.expectOne(PatientCheckupPaths.getByIdForHistory).flush('boom', { status: 500, statusText: 'Server Error' });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
      expect(open).not.toHaveBeenCalled();
      expect(component.loading()).toBeFalse();
    });

    it('the print preview lists the medicines, or says there are none', () => {
      component.patientAppointmentCheckUpDescription.set({ firstName: 'Ali', lastName: 'Khan', medicine: [] } as never);
      expect(component.medicines()).toEqual([]);
      component.patientAppointmentCheckUpDescription.set({ firstName: 'Ali', lastName: 'Khan', medicine: [{ medicineName: 'Panadol' }] } as never);
      expect(component.medicines().map((m) => m.medicineName)).toEqual(['Panadol']);
    });

    it('onPrint does nothing when the preview is not on the page', () => {
      const print = spyOn(window, 'print');
      component.onPrint();
      expect(print).not.toHaveBeenCalled();
    });
  });
});
