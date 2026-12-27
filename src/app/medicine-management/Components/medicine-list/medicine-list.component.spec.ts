import { HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { SweetAlertResult } from 'sweetalert2';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { APIPaths } from 'src/app/_common/constant';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { provideAppTesting } from '../../../../testing/app-testing';
import { MedicineListItem } from '../../models/medicine.models';
import { AddEditMedicineComponent } from './add-edit-medicine/add-edit-medicine.component';
import { MedicineDoctorManagementComponent } from './medicine-doctor-management/medicine-doctor-management.component';
import { MedicineListComponent } from './medicine-list.component';

const row = (id: string, name: string, status = 1, expiryDate = '2030-01-15T00:00:00'): MedicineListItem => ({
  id,
  serialNo: 1,
  medicineName: name,
  medicineTypeName: 'Tablet',
  medicineTypePotencyName: '500mg',
  startingDate: '2025-01-01T00:00:00',
  expiryDate,
  status,
});

describe('MedicineListComponent', () => {
  let component: MedicineListComponent;
  let fixture: ComponentFixture<MedicineListComponent>;
  let http: HttpTestingController;
  let confirmation: ConfirmationService;
  let fire: jasmine.Spy;

  const listRequests = () => http.match((r) => r.url === APIPaths.getAllMedicines);
  const lastList = (): TestRequest => {
    const all = listRequests();
    return all[all.length - 1];
  };
  const answerList = (req: TestRequest, rows: MedicineListItem[], totalCount = rows.length) =>
    req.flush({ success: true, message: '', data: { totalCount, dataList: rows } });
  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MedicineListComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(MedicineListComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    confirmation = TestBed.inject(ConfirmationService);
    fire = spyOn(Swal, 'fire').and.resolveTo({ isConfirmed: true } as SweetAlertResult);
    fixture.detectChanges();
    answerList(lastList(), [row('m1', 'Panadol'), row('m2', 'Brufen', 0)], 12);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('loading the list', () => {
    it('renders a row per medicine and the total count', () => {
      expect(text()).toContain('Panadol');
      expect(text()).toContain('Brufen');
      expect(component.count()).toBe(12);
      expect(component.loading()).toBeFalse();
      expect(text()).not.toContain('No data found.');
    });

    it('shows the empty state when there are no medicines', () => {
      component.fetchAllMedicines();
      answerList(lastList(), [], 0);
      fixture.detectChanges();
      expect(text()).toContain('No data found.');
    });

    it('shows the server message in a popup and keeps the current rows when the answer is a failure', () => {
      component.fetchAllMedicines();
      lastList().flush({ success: false, message: 'Nothing today', data: null });
      fixture.detectChanges();
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Nothing today' }));
      expect(component.rows().length).toBe(2);
      expect(component.loading()).toBeFalse();
    });

    it('shows a snackbar when the request itself fails', () => {
      const open = spyOn(TestBed.inject(MatSnackBar), 'open');
      component.fetchAllMedicines();
      lastList().flush('boom', { status: 500, statusText: 'Server Error' });
      expect(open).toHaveBeenCalledWith('Failed to load medicine type List data.', 'Retry', jasmine.anything());
      expect(component.loading()).toBeFalse();
    });
  });

  describe('search, sort and paging', () => {
    it('searching sends the typed name and goes back to the first page', () => {
      component.tableParams.start = 10;
      component.form.controls.medicineName.setValue('Pan');
      component.onSubmit();
      const req = lastList();
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(jasmine.objectContaining({ start: 0, medicineName: 'Pan' }));
    });

    it('the search form blocks submitting a name with a non-allowed character', () => {
      component.form.controls.medicineName.setValue('<<>>');
      expect(component.form.valid).toBeFalse();
    });

    it('sorting sends the column and direction from page one', () => {
      component.tableParams.start = 10;
      component.onSort({ active: 'medicineName', direction: 'desc' });
      expect(lastList().request.body).toEqual(
        jasmine.objectContaining({ sort: 'medicineName', order: 'desc', start: 0 }),
      );
    });

    it('paging sends the offset and page size', () => {
      component.onPaginate({ pageIndex: 2, pageSize: 10, length: 50, previousPageIndex: 1 });
      expect(lastList().request.body).toEqual(jasmine.objectContaining({ start: 20, limit: 10 }));
    });

    it('reset clears the search and reloads', () => {
      component.form.controls.medicineName.setValue('Pan');
      component.resetTable();
      expect(component.form.controls.medicineName.value).toBe('');
      expect(lastList().request.body.medicineName).toBe('');
    });

    it('the filter panel toggles open and closed', () => {
      expect(component.isCollapsed()).toBeTrue();
      component.toggleFilters();
      expect(component.isCollapsed()).toBeFalse();
    });
  });

  describe('expiry highlight', () => {
    const daysFromToday = (days: number) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return d.toISOString();
    };

    it('is red for past, today and tomorrow, and not for later or missing dates', () => {
      expect(component.isExpiringSoon(daysFromToday(-3))).toBeTrue();
      expect(component.isExpiringSoon(daysFromToday(0))).toBeTrue();
      expect(component.isExpiringSoon(daysFromToday(1))).toBeTrue();
      expect(component.isExpiringSoon(daysFromToday(10))).toBeFalse();
      expect(component.isExpiringSoon(null)).toBeFalse();
    });
  });

  describe('dialogs and navigation', () => {
    const openDialog = (closedWith: boolean | undefined) =>
      spyOn(TestBed.inject(MatDialog), 'open').and.returnValue({ afterClosed: () => of(closedWith) } as never);

    it('Add New opens the add dialog without an id and reloads after a save', () => {
      const open = openDialog(true);
      component.AddEdit();
      expect(open).toHaveBeenCalledWith(AddEditMedicineComponent, jasmine.objectContaining({ data: { MedicineId: undefined } }));
      expect(listRequests().length).toBe(1);
    });

    it('edit opens the dialog with the medicine id and does not reload when cancelled', () => {
      const open = openDialog(undefined);
      component.AddEdit('m1');
      expect(open).toHaveBeenCalledWith(AddEditMedicineComponent, jasmine.objectContaining({ data: { MedicineId: 'm1' } }));
      expect(listRequests().length).toBe(0);
    });

    it('manage doctors opens the mapping dialog with the medicine name and reloads after a save', () => {
      const open = openDialog(true);
      component.ManageMedicineDoctor('m2');
      expect(open).toHaveBeenCalledWith(
        MedicineDoctorManagementComponent,
        jasmine.objectContaining({ data: { MedicineId: 'm2', MedicineName: 'Brufen' } }),
      );
      expect(listRequests().length).toBe(1);
    });

    it('manage doctors does nothing while the list is empty', () => {
      const open = openDialog(true);
      component.rows.set([]);
      component.ManageMedicineDoctor('m2');
      expect(open).not.toHaveBeenCalled();
    });

    it('view navigates to view/<id> under the current route', () => {
      const navigate = spyOn(TestBed.inject(Router), 'navigate');
      component.ViewMedicines('m1');
      expect(navigate).toHaveBeenCalledWith(['view', 'm1'], jasmine.objectContaining({ relativeTo: jasmine.anything() }));
    });

    it('only active medicines have an edit button', () => {
      const edits = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('mat-icon')).filter(
        (icon) => icon.textContent?.trim() === 'edit',
      );
      expect(edits.length).toBe(1);
    });
  });

  describe('status toggle', () => {
    const answer = (isConfirmed: boolean) =>
      spyOn(confirmation, 'confirm').and.resolveTo({ isConfirmed } as SweetAlertResult);
    // A toggle that has just been switched OFF by the user (so it was ON before).
    const toggleSwitchedOff = () =>
      ({ checked: false, source: { checked: false } }) as unknown as MatSlideToggleChange;
    const toggleSwitchedOn = () => ({ checked: true, source: { checked: true } }) as unknown as MatSlideToggleChange;
    const statusRequests = () => http.match((r) => r.url === APIPaths.updateMedicinesStatus);

    it('asks first, and saves nothing until the user confirms', async () => {
      const ask = answer(false);
      const medicine = row('m1', 'Panadol');
      await component.updateStatus(toggleSwitchedOff(), medicine);
      expect(ask).toHaveBeenCalled();
      expect(ask.calls.mostRecent().args[0]).toContain('Deactivate "Panadol"');
      expect(statusRequests().length).toBe(0);
    });

    it('asks to activate when switching on', async () => {
      const ask = answer(false);
      await component.updateStatus(toggleSwitchedOn(), row('m2', 'Brufen', 0));
      expect(ask.calls.mostRecent().args[0]).toContain('Activate "Brufen"');
    });

    it('puts the toggle back and keeps the status when the user cancels', async () => {
      answer(false);
      const toggle = toggleSwitchedOff();
      const medicine = row('m1', 'Panadol');
      await component.updateStatus(toggle, medicine);
      expect(toggle.source.checked).toBeTrue();
      expect(medicine.status).toBe(1);
    });

    it('sends the new status once the user confirms', async () => {
      answer(true);
      await component.updateStatus(toggleSwitchedOff(), row('m1', 'Panadol'));
      const [req] = statusRequests();
      expect(req).toBeDefined();
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ id: 'm1', status: 0 });
    });

    it('on success shows a success popup and the row loses its edit button', async () => {
      answer(true);
      await component.updateStatus(toggleSwitchedOff(), component.rows()[0]);
      statusRequests()[0].flush({ success: true, message: 'Updated', data: null });
      fixture.detectChanges();
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Updated' }));
      expect(component.rows()[0].status).toBe(0);
      expect(component.loading()).toBeFalse();
      const edits = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('mat-icon')).filter(
        (icon) => icon.textContent?.trim() === 'edit',
      );
      expect(edits.length).toBe(0);
    });

    it('puts the toggle back when the server answers with a failure', async () => {
      answer(true);
      const toggle = toggleSwitchedOff();
      const medicine = row('m1', 'Panadol');
      await component.updateStatus(toggle, medicine);
      const [req] = statusRequests();
      req.flush({ success: false, message: 'Not allowed', data: null });
      expect(toggle.source.checked).toBeTrue();
      expect(medicine.status).toBe(1);
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Not allowed' }));
    });

    it('puts the toggle back and shows the server error when the request fails', async () => {
      answer(true);
      const toggle = toggleSwitchedOff();
      await component.updateStatus(toggle, row('m1', 'Panadol'));
      statusRequests()[0].flush('boom', { status: 500, statusText: 'Server Error' });
      expect(toggle.source.checked).toBeTrue();
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
      expect(component.loading()).toBeFalse();
    });
  });
});
