import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { APIPaths, ResultMessages } from 'src/app/_common/constant';
import { provideAppTesting } from 'src/testing/app-testing';
import { DoctorHoliday } from '../../models/doctor-holiday.model';
import { DoctorHolidaysListComponent } from './doctor-holidays-list.component';
import { AddEditDoctorHolidaysComponent } from './add-edit-doctor-holidays/add-edit-doctor-holidays.component';
import { DayNamePopupComponent } from './day-name-popup/day-name-popup.component';

const row = (over: Partial<DoctorHoliday> = {}): DoctorHoliday => ({
  doctorHolidayId: 'h-1',
  doctorId: 'd-1',
  firstName: 'Ann',
  lastName: 'Lee',
  fromDate: '2027-01-04T00:00:00',
  toDate: '2027-01-05T00:00:00',
  dayName: ['Monday', 'Tuesday'],
  reason: 'Conference',
  status: 1,
  serialNo: 1,
  ...over,
});

describe('DoctorHolidaysListComponent', () => {
  let fixture: ComponentFixture<DoctorHolidaysListComponent>;
  let component: DoctorHolidaysListComponent;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  const list = (rows: DoctorHoliday[], totalCount = rows.length) => ({
    success: true,
    message: '',
    data: { totalCount, dataList: rows },
  });
  const flushList = (answer: object) => {
    http.expectOne(APIPaths.getAllByProcDoctorHolidays).flush(answer);
    fixture.detectChanges();
  };
  const bodyRows = () => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tr[mat-row]'));
  const text = (el: Element) => el.textContent?.replace(/\s+/g, ' ').trim() ?? '';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DoctorHolidaysListComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    fixture = TestBed.createComponent(DoctorHolidaysListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('should create', () => {
    flushList(list([]));
    expect(component).toBeTruthy();
  });

  it('asks for the first page with empty filters on start', () => {
    const req = http.expectOne(APIPaths.getAllByProcDoctorHolidays);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ start: 0, limit: 5, sort: '', order: 'ASC', search: null, firstName: '', lastName: '', fromDate: null, toDate: null });
    req.flush(list([]));
  });

  it('shows the loading bar until the answer arrives', () => {
    expect(fixture.nativeElement.querySelector('mat-progress-bar')).not.toBeNull();
    flushList(list([row()]));
    expect(fixture.nativeElement.querySelector('mat-progress-bar')).toBeNull();
  });

  it('renders one row per holiday with names and dates', () => {
    flushList(list([row(), row({ doctorHolidayId: 'h-2', firstName: '', lastName: 'Kim', serialNo: 2, fromDate: '2027-02-01T00:00:00', toDate: '2027-02-01T00:00:00', dayName: ['Monday'] })]));
    const rows = bodyRows();
    expect(rows.length).toBe(2);
    expect(text(rows[0])).toContain('Ann');
    expect(text(rows[0])).toContain('Lee');
    expect(text(rows[0])).toContain('2027-01-04');
    expect(text(rows[0])).toContain('2027-01-05');
    expect(text(rows[0])).toContain('Monday, Tuesday');
    expect(text(rows[1])).toContain('N/A'); // empty first name
    expect(text(rows[1])).toContain('2027-02-01');
    expect(component.count()).toBe(2);
  });

  it('lists up to two day names directly and puts longer holidays behind a + button', () => {
    flushList(list([row(), row({ doctorHolidayId: 'h-2', dayName: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'] })]));
    const [short, long] = bodyRows();
    expect(short.querySelector('td.mat-column-dayName button')).toBeNull();
    expect(text(long.querySelector('td.mat-column-dayName')!)).toContain('Monday, Tuesday');
    expect(text(long.querySelector('td.mat-column-dayName')!)).not.toContain('Wednesday');
    expect(long.querySelector('td.mat-column-dayName button')).not.toBeNull();
  });

  it('the + button opens the day-name popup with all days', () => {
    flushList(list([row({ dayName: ['A', 'B', 'C'] })]));
    const open = spyOn(TestBed.inject(MatDialog), 'open').and.returnValue({} as MatDialogRef<unknown>);
    bodyRows()[0].querySelector<HTMLButtonElement>('td.mat-column-dayName button')!.click();
    expect(open).toHaveBeenCalledWith(DayNamePopupComponent, { width: '300px', data: { days: ['A', 'B', 'C'] } });
  });

  it('shows "No data found." for an empty list', () => {
    flushList(list([]));
    expect(bodyRows().length).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('No data found.');
  });

  it('shows the empty state when the list answers success: false (the service already popped the error)', () => {
    flushList({ success: false, message: 'boom', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'boom' }));
    expect(fixture.nativeElement.textContent).toContain('No data found.');
    expect(component.loading()).toBeFalse();
  });

  it('shows the failure popup when the request fails', () => {
    http.expectOne(APIPaths.getAllByProcDoctorHolidays).flush('x', { status: 500, statusText: 'Server Error' });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Failed to load Doctor Holiday List data.' }));
    expect(component.loading()).toBeFalse();
  });

  it('shows the edit (person) button only for active holidays', () => {
    flushList(list([row(), row({ doctorHolidayId: 'h-2', status: 0 })]));
    const rows = bodyRows();
    expect(rows[0].querySelector('button[matTooltip="Manage User"]')).not.toBeNull();
    expect(rows[1].querySelector('button[matTooltip="Manage User"]')).toBeNull();
  });

  describe('search', () => {
    beforeEach(() => flushList(list([row()])));

    it('sends the typed names and the dates as YYYY-MM-DD, starting at the first row', () => {
      component.form.patchValue({ firstName: 'An', lastName: 'Le', fromDate: new Date(2027, 0, 4), toDate: new Date(2027, 0, 9) });
      component.onSubmit();
      const req = http.expectOne(APIPaths.getAllByProcDoctorHolidays);
      expect(req.request.body).toEqual(jasmine.objectContaining({ firstName: 'An', lastName: 'Le', fromDate: '2027-01-04', toDate: '2027-01-09', start: 0 }));
      req.flush(list([]));
    });

    it('the Search button is disabled when a name filter is invalid', () => {
      const button = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
      expect(button.disabled).toBeFalse();
      component.form.controls.firstName.setValue('x'.repeat(51));
      fixture.detectChanges();
      expect(button.disabled).toBeTrue();
    });

    it('reset clears the filters and reloads', () => {
      component.form.patchValue({ firstName: 'An', fromDate: '2027-01-04' });
      component.resetTable();
      const req = http.expectOne(APIPaths.getAllByProcDoctorHolidays);
      expect(req.request.body).toEqual(jasmine.objectContaining({ firstName: '', lastName: '', fromDate: null, toDate: null }));
      req.flush(list([]));
    });

    it('sorts on the server and restarts at the first page', () => {
      component.onSort({ active: 'lastName', direction: 'desc' });
      const req = http.expectOne(APIPaths.getAllByProcDoctorHolidays);
      expect(req.request.body).toEqual(jasmine.objectContaining({ sort: 'lastName', order: 'desc', start: 0 }));
      req.flush(list([]));
    });

    it('pages: sends start and limit', () => {
      component.onPaginate({ pageIndex: 3, pageSize: 25, length: 100, previousPageIndex: 2 });
      const req = http.expectOne(APIPaths.getAllByProcDoctorHolidays);
      expect(req.request.body).toEqual(jasmine.objectContaining({ start: 75, limit: 25 }));
      expect(component.pageSize()).toBe(25);
      req.flush(list([], 100));
      expect(component.count()).toBe(100);
    });
  });

  describe('handleDateSelection', () => {
    beforeEach(() => flushList(list([])));

    it('formats a picked date as the local calendar day', () => {
      component.form.controls.fromDate.setValue(new Date(2027, 5, 1, 23, 30));
      component.handleDateSelection('fromDate');
      expect(component.form.controls.fromDate.value).toBe('2027-06-01');
    });

    it('clears empty and unusable values', () => {
      component.form.controls.toDate.setValue('not a date');
      component.handleDateSelection('toDate');
      expect(component.form.controls.toDate.value).toBeNull();
      component.form.controls.fromDate.setValue('');
      component.handleDateSelection('fromDate');
      expect(component.form.controls.fromDate.value).toBeNull();
    });

    it('limits a date to one year from today', () => {
      const far = new Date();
      far.setFullYear(far.getFullYear() + 3);
      component.form.controls.toDate.setValue(far);
      component.handleDateSelection('toDate');
      expect(component.form.controls.toDate.value).toBe(component.maxDate);
    });
  });

  describe('status toggle', () => {
    beforeEach(() => flushList(list([row()])));

    it('switches the row off, shows the success message and hides the edit button', () => {
      component.updateStatus(false, row());
      const req = http.expectOne(APIPaths.activeInActive);
      expect(req.request.body).toEqual({ id: 'h-1', status: 0 });
      req.flush({ success: true, message: 'Updated', data: null });
      fixture.detectChanges();

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Updated' }));
      expect(component.rows()![0].status).toBe(0);
      expect(bodyRows()[0].querySelector('button[matTooltip="Manage User"]')).toBeNull();
      expect(component.loading()).toBeFalse();
    });

    it('shows the error message and keeps the row on when the server says no', () => {
      component.updateStatus(false, row());
      http.expectOne(APIPaths.activeInActive).flush({ success: false, message: 'Denied', data: null });
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Denied' }));
      expect(component.rows()![0].status).toBe(1);
    });

    it('shows the server error text and reverts when the request fails', () => {
      component.updateStatus(true, row({ status: 0 }));
      http.expectOne(APIPaths.activeInActive).flush('x', { status: 500, statusText: 'Server Error' });
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: ResultMessages.serverError }));
      expect(component.loading()).toBeFalse();
    });
  });

  it('opens the add/edit dialog for a holiday and reloads only when it closes with true', () => {
    flushList(list([row()]));
    const open = spyOn(TestBed.inject(MatDialog), 'open').and.returnValues(
      { afterClosed: () => of(undefined) } as MatDialogRef<unknown>,
      { afterClosed: () => of(true) } as MatDialogRef<unknown>,
    );
    component.AddEdit();
    http.expectNone(APIPaths.getAllByProcDoctorHolidays);
    component.AddEdit('h-1');
    expect(open.calls.mostRecent().args[0]).toBe(AddEditDoctorHolidaysComponent);
    expect(open.calls.mostRecent().args[1]).toEqual(jasmine.objectContaining({ data: { doctorHolidayId: 'h-1' }, width: '60%', maxHeight: '90vh' }));
    http.expectOne(APIPaths.getAllByProcDoctorHolidays).flush(list([]));
  });

  it('the Add New button opens the dialog without an id', () => {
    flushList(list([]));
    const open = spyOn(TestBed.inject(MatDialog), 'open').and.returnValue({ afterClosed: () => of(undefined) } as MatDialogRef<unknown>);
    fixture.nativeElement.querySelector('button[title="Add New"]').click();
    expect(open.calls.mostRecent().args[1]).toEqual(jasmine.objectContaining({ data: { doctorHolidayId: undefined } }));
  });

  it('the filter header toggles the collapse state', () => {
    flushList(list([]));
    expect(component.isCollapsed()).toBeTrue();
    fixture.nativeElement.querySelector('.filter-header').click();
    expect(component.isCollapsed()).toBeFalse();
  });
});
