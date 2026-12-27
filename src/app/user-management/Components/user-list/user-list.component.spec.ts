import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from '../../../../testing/app-testing';
import { environment } from '../../../../environments/environment';
import { UserRow } from '../../models/user.models';
import { UserListComponent } from './user-list.component';
import { AddEditUserComponent } from './add-edit-user/add-edit-user.component';

const account = environment.baseUrl + 'Account';

const user = (over: Partial<UserRow> = {}): UserRow => ({
  userId: 'u1',
  serialNo: 1,
  email: 'ali@example.com',
  firstName: 'Ali',
  lastName: 'Khan',
  mobileNumber: '03001234567',
  cnic: '35201-1234567-1',
  city: 'Lahore',
  status: 1,
  roleName: 'Doctor',
  ...over,
});

describe('UserListComponent', () => {
  let component: UserListComponent;
  let fixture: ComponentFixture<UserListComponent>;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  const host = (): HTMLElement => fixture.nativeElement;
  const bodyRows = () => Array.from(host().querySelectorAll('tr[mat-row]'));
  const listUrl = `${account}/GetAllByProc`;
  const page = (rows: UserRow[], totalCount = rows.length) => ({ success: true, message: '', data: { totalCount, dataList: rows } });
  const answerList = (rows: UserRow[], totalCount = rows.length) => {
    http.expectOne(listUrl).flush(page(rows, totalCount));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserListComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    fixture = TestBed.createComponent(UserListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('should create', () => {
    answerList([]);
    expect(component).toBeTruthy();
  });

  it('asks for the first page of 5 with empty filters', () => {
    const req = http.expectOne(listUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      start: 0, limit: 5, sort: '', order: 'ASC', search: null,
      firstName: '', lastName: '', email: '', city: '', cnic: '', mobileNumber: '',
    });
    req.flush(page([]));
  });

  it('shows the progress bar while loading and then one table row per user', () => {
    expect(host().querySelector('mat-progress-bar')).not.toBeNull();
    answerList([user(), user({ userId: 'u2', serialNo: 2, firstName: 'Sara', city: '' })], 2);

    expect(host().querySelector('mat-progress-bar')).toBeNull();
    const rows = bodyRows();
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Ali');
    expect(rows[0].textContent).toContain('ali@example.com');
    expect(rows[0].textContent).toContain('Doctor');
    expect(rows[1].textContent).toContain('Sara');
    expect(rows[1].textContent).toContain('N/A'); // the empty city
    expect(component.count()).toBe(2);
  });

  it('shows "No data found." for an empty answer', () => {
    answerList([]);
    expect(bodyRows().length).toBe(0);
    expect(host().textContent).toContain('No data found.');
  });

  it('shows the server message in a popup and an empty table for a failure answer', () => {
    http.expectOne(listUrl).flush({ success: false, message: 'No users', data: null });
    fixture.detectChanges();
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'No users', icon: 'error' }));
    expect(component.loading()).toBeFalse();
    expect(host().textContent).toContain('No data found.');
  });

  it('shows a snack bar when the request fails', () => {
    const open = spyOn(TestBed.inject(MatSnackBar), 'open');
    http.expectOne(listUrl).flush('x', { status: 500, statusText: 'Server Error' });
    expect(open).toHaveBeenCalledWith('Failed to load User List data.', 'Retry', jasmine.any(Object));
    expect(component.loading()).toBeFalse();
  });

  it('shows the manage button only for active users', () => {
    answerList([user(), user({ userId: 'u2', status: 0, serialNo: 2 })], 2);
    const icons = bodyRows().map((r) => Array.from(r.querySelectorAll('mat-icon')).map((i) => i.textContent?.trim()));
    expect(icons[0]).toEqual(['visibility', 'person']);
    expect(icons[1]).toEqual(['visibility']);
  });

  describe('search, sort and paging', () => {
    beforeEach(() => answerList([user()], 40));

    it('searches with the typed filters from the first row', () => {
      component.tableParams.update((p) => ({ ...p, start: 10 }));
      component.form.patchValue({ firstName: 'Al', city: 'Lah' });
      component.onSubmit();
      const req = http.expectOne(listUrl);
      expect(req.request.body).toEqual(jasmine.objectContaining({ firstName: 'Al', city: 'Lah', start: 0 }));
      req.flush(page([user()]));
    });

    it('blocks the search button when a filter is invalid', () => {
      component.form.controls.mobileNumber.setValue('abc');
      fixture.detectChanges();
      expect(component.form.valid).toBeFalse();
      expect((host().querySelector('button[type=submit]') as HTMLButtonElement).disabled).toBeTrue();
    });

    it('sorts on the server', () => {
      component.onSort({ active: 'firstName', direction: 'asc' });
      const req = http.expectOne(listUrl);
      expect(req.request.body).toEqual(jasmine.objectContaining({ sort: 'firstName', order: 'asc', start: 0 }));
      req.flush(page([user()]));
    });

    it('pages on the server with start = pageIndex * pageSize', () => {
      component.onPaginate({ pageIndex: 3, pageSize: 5, length: 40, previousPageIndex: 2 });
      const req = http.expectOne(listUrl);
      expect(req.request.body).toEqual(jasmine.objectContaining({ start: 15, limit: 5 }));
      req.flush(page([user()]));
    });

    it('reset clears the filters and reloads', () => {
      component.form.patchValue({ firstName: 'Al' });
      component.resetTable();
      const req = http.expectOne(listUrl);
      expect(req.request.body.firstName).toBe('');
      req.flush(page([user()]));
    });
  });

  describe('status toggle', () => {
    const clickToggle = () => (host().querySelector('button[role=switch]') as HTMLButtonElement).click();
    const toggleChecked = () => (host().querySelector('button[role=switch]') as HTMLButtonElement).getAttribute('aria-checked');
    const url = `${account}/ActiveInactive`;

    beforeEach(() => answerList([user()]));

    it('switches the user off, shows the message and updates the row', () => {
      clickToggle();
      const req = http.expectOne(url);
      expect(req.request.body).toEqual({ id: 'u1', status: 0 });
      req.flush({ success: true, message: 'Updated', data: null });
      fixture.detectChanges();

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Updated', icon: 'success' }));
      expect(component.rows()[0].status).toBe(0);
      expect(toggleChecked()).toBe('false');
      expect(host().querySelectorAll('tr[mat-row] mat-icon').length).toBe(1);
    });

    it('puts the toggle back and shows the error when the server refuses', () => {
      clickToggle();
      http.expectOne(url).flush({ success: false, message: 'Refused', data: null });
      fixture.detectChanges();
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Refused', icon: 'error' }));
      expect(component.rows()[0].status).toBe(1);
      expect(toggleChecked()).toBe('true');
      expect(component.loading()).toBeFalse();
    });

    it('puts the toggle back and shows "Internal Server Error" when the request fails', () => {
      clickToggle();
      http.expectOne(url).flush('x', { status: 500, statusText: 'Server Error' });
      fixture.detectChanges();
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Internal Server Error' }));
      expect(toggleChecked()).toBe('true');
      expect(component.loading()).toBeFalse();
    });
  });

  describe('dialogs and navigation', () => {
    let open: jasmine.Spy;
    const closeWith = (result: boolean | undefined) =>
      open.and.returnValue({ afterClosed: () => of(result) } as MatDialogRef<AddEditUserComponent>);

    beforeEach(() => {
      answerList([user()]);
      open = spyOn(TestBed.inject(MatDialog), 'open');
    });

    it('Add New opens the dialog without a user id and reloads after a save', () => {
      closeWith(true);
      (host().querySelector('button[title="Add New"]') as HTMLButtonElement).click();
      expect(open).toHaveBeenCalledWith(
        AddEditUserComponent,
        jasmine.objectContaining({ data: { userId: undefined }, disableClose: true, width: '60%' }),
      );
      http.expectOne(listUrl).flush(page([]));
    });

    it('the manage button opens the dialog with the user id', () => {
      closeWith(false);
      (host().querySelectorAll('tr[mat-row] button.action-button, tr[mat-row] button[mat-icon-button]')[1] as HTMLButtonElement).click();
      expect(open.calls.mostRecent().args[1].data).toEqual({ userId: 'u1' });
      http.expectNone(listUrl);
    });

    it('the view button navigates to view/<id>', () => {
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      (host().querySelector('tr[mat-row] button.action-button') as HTMLButtonElement).click();
      expect(navigate).toHaveBeenCalledWith(['view', 'u1'], { relativeTo: TestBed.inject(ActivatedRoute) });
    });
  });
});
