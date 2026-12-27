import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from '../../../../testing/app-testing';
import { APIPaths } from '../../../_common/constant';
import { MedicineTypeRow } from '../../models/medicine-type.models';
import { AddeditmecinetypeComponent } from '../addeditmecinetype/addeditmecinetype.component';
import { MedicineTypeListComponent } from './medicine-type-list.component';

const row = (over: Partial<MedicineTypeRow> = {}): MedicineTypeRow => ({
  id: 'id-1',
  typeName: 'Tablet',
  medicinePotency: ['5 mg', '10 mg'],
  status: 1,
  serialNo: 1,
  ...over,
});

describe('MedicineTypeListComponent', () => {
  let component: MedicineTypeListComponent;
  let fixture: ComponentFixture<MedicineTypeListComponent>;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  const host = (): HTMLElement => fixture.nativeElement;
  const bodyRows = () => Array.from(host().querySelectorAll('tr[mat-row]'));
  const answerList = (rows: MedicineTypeRow[], totalCount = rows.length) => {
    http
      .expectOne(APIPaths.getAllMedicineType)
      .flush({ success: true, message: 'ok', data: { totalCount, dataList: rows } });
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MedicineTypeListComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    fixture = TestBed.createComponent(MedicineTypeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('should create', () => {
    answerList([]);
    expect(component).toBeTruthy();
  });

  it('shows the progress bar until the first answer arrives, then the rows', () => {
    expect(component.loading()).toBeTrue();
    expect(host().querySelector('mat-progress-bar')).not.toBeNull();

    answerList([row(), row({ id: 'id-2', typeName: 'Syrup', medicinePotency: null, serialNo: 2 })], 2);

    expect(component.loading()).toBeFalse();
    expect(host().querySelector('mat-progress-bar')).toBeNull();
    const rows = bodyRows();
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Tablet');
    expect(rows[0].textContent).toContain('5 mg, 10 mg');
    expect(rows[1].textContent).toContain('Syrup');
    expect(component.count()).toBe(2);
  });

  it('asks for the first page of 5 with no filter', () => {
    const req = http.expectOne(APIPaths.getAllMedicineType);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ start: 0, limit: 5, sort: '', order: 'ASC', search: null, typeName: '' });
    req.flush({ success: true, message: '', data: { totalCount: 0, dataList: [] } });
  });

  it('shows "No data found." when the answer has no rows', () => {
    answerList([]);
    expect(bodyRows().length).toBe(0);
    expect(host().textContent).toContain('No data found.');
  });

  it('shows the server message in a popup and an empty table when the answer is a failure', () => {
    http.expectOne(APIPaths.getAllMedicineType).flush({ success: false, message: 'Nothing to show', data: null });
    fixture.detectChanges();

    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Nothing to show', icon: 'error' }));
    expect(component.loading()).toBeFalse();
    expect(host().textContent).toContain('No data found.');
  });

  it('shows a snack bar and stops loading when the request itself fails', () => {
    const open = spyOn(TestBed.inject(MatSnackBar), 'open');
    http.expectOne(APIPaths.getAllMedicineType).flush('boom', { status: 500, statusText: 'Server Error' });

    expect(open).toHaveBeenCalledWith('Failed to load User List data.', 'Retry', jasmine.any(Object));
    expect(component.loading()).toBeFalse();
  });

  it('shows the edit button only for active medicine types', () => {
    answerList([row(), row({ id: 'id-2', status: 0, serialNo: 2 })], 2);
    const icons = bodyRows().map((r) => Array.from(r.querySelectorAll('mat-icon')).map((i) => i.textContent?.trim()));
    expect(icons[0]).toEqual(['visibility', 'edit']);
    expect(icons[1]).toEqual(['visibility']);
  });

  describe('search, sort and paging', () => {
    beforeEach(() => answerList([row()], 40));

    it('searches with the typed name from the first row', () => {
      component.tableParams.update((p) => ({ ...p, start: 10 }));
      component.form.controls.typeName.setValue('Tab');
      component.onSubmit();

      const req = http.expectOne(APIPaths.getAllMedicineType);
      expect(req.request.body.typeName).toBe('Tab');
      expect(req.request.body.start).toBe(0);
      req.flush({ success: true, message: '', data: { totalCount: 1, dataList: [row()] } });
    });

    it('does not let an invalid search be submitted', () => {
      component.form.controls.typeName.setValue('x'.repeat(51));
      fixture.detectChanges();
      const submit = host().querySelector('button[type=submit]') as HTMLButtonElement;
      expect(component.form.valid).toBeFalse();
      expect(submit.disabled).toBeTrue();
    });

    it('sorts on the server by the chosen column and direction', () => {
      component.onSort({ active: 'typeName', direction: 'desc' });
      const req = http.expectOne(APIPaths.getAllMedicineType);
      expect(req.request.body).toEqual(jasmine.objectContaining({ sort: 'typeName', order: 'desc', start: 0 }));
      req.flush({ success: true, message: '', data: { totalCount: 1, dataList: [row()] } });
    });

    it('pages on the server with start = pageIndex * pageSize', () => {
      component.onPaginate({ pageIndex: 2, pageSize: 10, length: 40, previousPageIndex: 1 });
      const req = http.expectOne(APIPaths.getAllMedicineType);
      expect(req.request.body).toEqual(jasmine.objectContaining({ limit: 10, start: 20 }));
      req.flush({ success: true, message: '', data: { totalCount: 40, dataList: [row()] } });
      expect(component.tableParams().limit).toBe(10);
    });

    it('reset clears the search and loads the list again', () => {
      component.form.controls.typeName.setValue('Tab');
      component.resetTable();
      const req = http.expectOne(APIPaths.getAllMedicineType);
      expect(req.request.body.typeName).toBe('');
      expect(component.form.controls.typeName.value).toBe('');
      req.flush({ success: true, message: '', data: { totalCount: 1, dataList: [row()] } });
    });

    it('toggles the filter panel when the header is clicked', () => {
      expect(component.isCollapsed()).toBeTrue();
      (host().querySelector('.filter-header') as HTMLElement).click();
      expect(component.isCollapsed()).toBeFalse();
    });
  });

  describe('status toggle', () => {
    const toggle = () => fixture.debugElement.query(By.directive(MatSlideToggle)).componentInstance as MatSlideToggle;

    const clickToggle = () => (host().querySelector('button[role=switch]') as HTMLButtonElement).click();

    beforeEach(() => answerList([row()]));

    it('posts the new status, shows the message and keeps the new position', () => {
      clickToggle();

      const req = http.expectOne(APIPaths.updateMedicineTypeStatus);
      expect(req.request.body).toEqual({ id: 'id-1', status: 0 });
      expect(component.loading()).toBeTrue();
      req.flush({ success: true, message: 'Updated', data: null });
      fixture.detectChanges();

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Updated', icon: 'success' }));
      expect(component.rows()[0].status).toBe(0);
      expect(toggle().checked).toBeFalse();
      expect(component.loading()).toBeFalse();
      // an inactive row loses its edit button
      expect(host().querySelectorAll('tr[mat-row] mat-icon').length).toBe(1);
    });

    it('puts the toggle back and shows the error when the server refuses', () => {
      clickToggle();
      http.expectOne(APIPaths.updateMedicineTypeStatus).flush({ success: false, message: 'Refused', data: null });
      fixture.detectChanges();

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Refused', icon: 'error' }));
      expect(component.rows()[0].status).toBe(1);
      expect(toggle().checked).toBeTrue();
      expect(component.loading()).toBeFalse();
    });

    it('puts the toggle back and shows "Internal Server Error" when the request fails', () => {
      clickToggle();
      http.expectOne(APIPaths.updateMedicineTypeStatus).flush('x', { status: 500, statusText: 'Server Error' });

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Internal Server Error' }));
      expect(toggle().checked).toBeTrue();
      expect(component.loading()).toBeFalse();
    });
  });

  describe('dialogs and navigation', () => {
    let open: jasmine.Spy;
    const answerWith = (closeResult: boolean | undefined) => {
      open.and.returnValue({ afterClosed: () => of(closeResult) } as MatDialogRef<AddeditmecinetypeComponent>);
    };

    beforeEach(() => {
      answerList([row()]);
      open = spyOn(TestBed.inject(MatDialog), 'open');
    });

    it('Add New opens the dialog without an id and reloads after a save', () => {
      answerWith(true);
      (host().querySelector('button[title="Add New"]') as HTMLButtonElement).click();

      expect(open).toHaveBeenCalledWith(
        AddeditmecinetypeComponent,
        jasmine.objectContaining({ data: { MedicineTypeId: undefined }, disableClose: true, width: '60%' }),
      );
      http.expectOne(APIPaths.getAllMedicineType).flush({ success: true, message: '', data: { totalCount: 0, dataList: [] } });
    });

    it('edit opens the dialog with the id of the row', () => {
      answerWith(false);
      component.AddEdit('id-1');
      expect(open.calls.mostRecent().args[1].data).toEqual({ MedicineTypeId: 'id-1' });
    });

    it('does not reload when the dialog is closed without saving', () => {
      answerWith(undefined);
      component.AddEdit('id-1');
      http.expectNone(APIPaths.getAllMedicineType);
      expect(open).toHaveBeenCalledTimes(1);
    });

    it('the view button navigates to view/<id> relative to the route', () => {
      const router = TestBed.inject(Router);
      const navigate = spyOn(router, 'navigate').and.resolveTo(true);
      (host().querySelector('tr[mat-row] button.action-button') as HTMLButtonElement).click();
      expect(navigate).toHaveBeenCalledWith(['view', 'id-1'], { relativeTo: TestBed.inject(ActivatedRoute) });
    });
  });
});


