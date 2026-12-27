import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { SweetAlertResult } from 'sweetalert2';

import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { provideAppTesting } from '../../../../testing/app-testing';
import { MedicineListComponent } from './medicine-list.component';

describe('MedicineListComponent', () => {
  let component: MedicineListComponent;
  let fixture: ComponentFixture<MedicineListComponent>;
  let http: HttpTestingController;
  let confirmation: ConfirmationService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MedicineListComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(MedicineListComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    confirmation = TestBed.inject(ConfirmationService);
    fixture.detectChanges();
    http.match(() => true); // the list loads its rows on init; not under test here
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('status toggle', () => {
    const answer = (isConfirmed: boolean) => spyOn(confirmation, 'confirm').and.resolveTo({ isConfirmed } as SweetAlertResult);
    // A toggle that has just been switched OFF by the user (so it was ON before).
    const toggleSwitchedOff = () => ({ checked: false, source: { checked: false } }) as unknown as MatSlideToggleChange;
    const statusRequests = () => http.match((r) => r.url.toLowerCase().endsWith('/activeinactive'));

    it('asks first, and saves nothing until the user confirms', async () => {
      const ask = answer(false);
      const medicine = { id: 'm1', medicineName: 'Panadol', status: 1 };
      await component.updateStatus(toggleSwitchedOff(), medicine);
      expect(ask).toHaveBeenCalled();
      expect(ask.calls.mostRecent().args[0]).toContain('Deactivate "Panadol"');
      expect(statusRequests().length).toBe(0);
    });

    it('puts the toggle back and keeps the status when the user cancels', async () => {
      answer(false);
      const toggle = toggleSwitchedOff();
      const medicine = { id: 'm1', status: 1 };
      await component.updateStatus(toggle, medicine);
      expect(toggle.source.checked).toBeTrue();
      expect(medicine.status).toBe(1);
    });

    it('sends the new status once the user confirms', async () => {
      answer(true);
      const medicine = { id: 'm1', status: 1 };
      await component.updateStatus(toggleSwitchedOff(), medicine);
      const [req] = statusRequests();
      expect(req).toBeDefined();
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ id: 'm1', status: 0 });
    });

    it('puts the toggle back when the server answers with a failure', async () => {
      answer(true);
      const toggle = toggleSwitchedOff();
      const medicine = { id: 'm1', status: 1 };
      await component.updateStatus(toggle, medicine);
      const [req] = statusRequests();
      req.flush({ success: false, message: 'Not allowed' });
      expect(toggle.source.checked).toBeTrue();
      expect(medicine.status).toBe(1);
    });
  });
});
