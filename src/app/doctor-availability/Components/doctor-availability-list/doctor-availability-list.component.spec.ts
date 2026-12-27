import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { APIPaths, ResultMessages } from 'src/app/_common/constant';
import { provideAppTesting } from 'src/testing/app-testing';
import { DoctorAvailability } from '../../models/doctor-availability.model';
import { DoctorAvailabilityListComponent } from './doctor-availability-list.component';

const row = (over: Partial<DoctorAvailability> = {}): DoctorAvailability => ({
  availabilityId: 'a-1',
  doctorId: 'd-1',
  doctorName: 'Dr A',
  dayId: 1,
  dayName: 'Monday',
  doctorTimeSlots: [{ startTime: '09:00', endTime: '13:30' }],
  appointmentDurationMinutes: 15,
  createdAt: '2026-01-01T00:00:00',
  status: 1,
  serialNo: 1,
  ...over,
});

describe('DoctorAvailabilityListComponent', () => {
  let fixture: ComponentFixture<DoctorAvailabilityListComponent>;
  let component: DoctorAvailabilityListComponent;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  const list = (rows: DoctorAvailability[], totalCount = rows.length) => ({
    success: true,
    message: '',
    data: { totalCount, dataList: rows },
  });
  const flushList = (answer: object) => {
    http.expectOne(APIPaths.getAllDoctorAvailability).flush(answer);
    fixture.detectChanges();
  };
  const bodyRows = () => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tr[mat-row]'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DoctorAvailabilityListComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    fixture = TestBed.createComponent(DoctorAvailabilityListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('should create', () => {
    flushList(list([]));
    expect(component).toBeTruthy();
  });

  it('asks for the first page on start', () => {
    const req = http.expectOne(APIPaths.getAllDoctorAvailability);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ start: 0, limit: 5, sort: '', order: 'ASC', search: null, dayId: null });
    req.flush(list([]));
  });

  it('shows the loading bar until the answer arrives', () => {
    expect(fixture.nativeElement.querySelector('mat-progress-bar')).not.toBeNull();
    flushList(list([row()]));
    expect(fixture.nativeElement.querySelector('mat-progress-bar')).toBeNull();
  });

  it('renders one table row per availability with its details', () => {
    flushList(list([row(), row({ availabilityId: 'a-2', doctorName: 'Dr B', dayName: 'Tuesday', serialNo: 2, doctorTimeSlots: [] })]));

    const rows = bodyRows();
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Dr A');
    expect(rows[0].textContent).toContain('Monday');
    expect(rows[0].textContent).toContain('9:00 AM - 1:30 PM');
    expect(rows[0].textContent).toContain('15');
    expect(rows[1].textContent).toContain('Dr B');
    expect(rows[1].textContent).toContain('N/A');
    expect(component.count()).toBe(2);
  });

  it('shows "No data found." for an empty list', () => {
    flushList(list([]));
    expect(bodyRows().length).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('No data found.');
    expect(component.count()).toBe(0);
  });

  it('shows the empty state when the list answers success: false (the service already popped the error)', () => {
    flushList({ success: false, message: 'boom', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'boom' }));
    expect(fixture.nativeElement.textContent).toContain('No data found.');
    expect(component.loading()).toBeFalse();
  });

  it('opens the "Retry" snackbar when the request fails', () => {
    const open = spyOn(TestBed.inject(MatSnackBar), 'open');
    http.expectOne(APIPaths.getAllDoctorAvailability).flush('x', { status: 500, statusText: 'Server Error' });
    expect(open).toHaveBeenCalledWith('Failed to load doctorAvailability List data.', 'Retry', jasmine.any(Object));
    expect(component.loading()).toBeFalse();
  });

  it('shows the edit button only for active availabilities', () => {
    flushList(list([row(), row({ availabilityId: 'a-2', status: 0 })]));
    const rows = bodyRows();
    expect(rows[0].querySelector('button[matTooltip="Edit"]')).not.toBeNull();
    expect(rows[1].querySelector('button[matTooltip="Edit"]')).toBeNull();
  });

  it('searches again from the first row with the selected day', () => {
    flushList(list([row()]));
    component.form.controls.dayId.setValue(3);
    component.onSubmit();
    const req = http.expectOne(APIPaths.getAllDoctorAvailability);
    expect(req.request.body.dayId).toBe(3);
    expect(req.request.body.start).toBe(0);
    req.flush(list([]));
  });

  it('reset clears the day filter and reloads', () => {
    flushList(list([row()]));
    component.form.controls.dayId.setValue(3);
    component.resetTable();
    const req = http.expectOne(APIPaths.getAllDoctorAvailability);
    expect(req.request.body.dayId).toBeNull();
    req.flush(list([]));
  });

  it('sorts on the server and restarts at the first page', () => {
    flushList(list([row()]));
    component.onSort({ active: 'appointmentDurationMinutes', direction: 'desc' });
    const req = http.expectOne(APIPaths.getAllDoctorAvailability);
    expect(req.request.body).toEqual(jasmine.objectContaining({ sort: 'appointmentDurationMinutes', order: 'desc', start: 0 }));
    req.flush(list([]));
  });

  it('pages: sends start and limit and updates the page size', () => {
    flushList(list([row()], 30));
    component.onPaginate({ pageIndex: 2, pageSize: 10, length: 30, previousPageIndex: 1 });
    const req = http.expectOne(APIPaths.getAllDoctorAvailability);
    expect(req.request.body).toEqual(jasmine.objectContaining({ start: 20, limit: 10 }));
    expect(component.pageSize()).toBe(10);
    req.flush(list([], 30));
    expect(component.count()).toBe(30);
  });

  describe('status toggle', () => {
    beforeEach(() => flushList(list([row()])));

    it('switches the row off and shows the success message', () => {
      component.updateStatus(false, row());
      const req = http.expectOne(APIPaths.DoctorAvaailabilityActiveInActive);
      expect(req.request.body).toEqual({ id: 'a-1', status: 0 });
      req.flush({ success: true, message: 'Updated', data: null });
      fixture.detectChanges();

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Updated' }));
      expect(component.dataSource()?.data[0].status).toBe(0);
      expect(bodyRows()[0].querySelector('button[matTooltip="Edit"]')).toBeNull();
      expect(component.loading()).toBeFalse();
    });

    it('shows the error message and keeps the row on when the server says no', () => {
      component.updateStatus(false, row());
      http.expectOne(APIPaths.DoctorAvaailabilityActiveInActive).flush({ success: false, message: 'Denied', data: null });

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Denied' }));
      expect(component.dataSource()?.data[0].status).toBe(1);
    });

    it('shows the server error text and reverts when the request fails', () => {
      component.updateStatus(true, row({ status: 0 }));
      http.expectOne(APIPaths.DoctorAvaailabilityActiveInActive).flush('x', { status: 500, statusText: 'Server Error' });
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: ResultMessages.serverError }));
      expect(component.loading()).toBeFalse();
    });
  });

  it('opens the add dialog and reloads only when it closes with true', () => {
    flushList(list([row()]));
    const open = spyOn(TestBed.inject(MatDialog), 'open').and.returnValues(
      { afterClosed: () => of(undefined) } as MatDialogRef<unknown>,
      { afterClosed: () => of(true) } as MatDialogRef<unknown>,
    );

    component.AddEdit();
    http.expectNone(APIPaths.getAllDoctorAvailability);
    component.AddEdit('a-1');
    expect(open.calls.mostRecent().args[1]).toEqual(jasmine.objectContaining({ data: { id: 'a-1' }, width: '60%' }));
    http.expectOne(APIPaths.getAllDoctorAvailability).flush(list([]));
  });

  it('navigates to the view page of the row', () => {
    flushList(list([row()]));
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    component.ViewDoctorAvailability('a-1');
    expect(navigate).toHaveBeenCalledWith(['view', 'a-1'], { relativeTo: TestBed.inject(ActivatedRoute) });
  });

  it('formats time slots in 12-hour time', () => {
    flushList(list([]));
    expect(component.getFormattedTimeSlots(undefined)).toBe('N/A');
    expect(component.getFormattedTimeSlots([])).toBe('N/A');
    expect(component.getFormattedTimeSlots([{ startTime: '00:05', endTime: '23:45' }, { startTime: '08:00', endTime: '12:00' }])).toBe(
      '12:05 AM - 11:45 PM, 8:00 AM - 12:00 PM',
    );
    expect(component.getFormattedTimeSlots([{ startTime: 'x', endTime: '09:00' }])).toBe('Invalid Time - 9:00 AM');
    expect(component.convertTo12HourFormat('')).toBe('Invalid Time');
    expect(component.convertTo12HourFormat('9')).toBe('Invalid Time');
  });

  it('the filter header toggles the collapse state', () => {
    flushList(list([]));
    expect(component.isCollapsed()).toBeTrue();
    fixture.nativeElement.querySelector('.filter-header').click();
    expect(component.isCollapsed()).toBeFalse();
  });
});


