import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';

import { matDialogRefStub, provideAppTesting } from '../../../../../testing/app-testing';
import { PatientDiscountDialogData } from '../../../models/patient-appointment.models';
import { PatientAppointmentPaths } from '../../../Services/patient-appointment.service';
import { PatientDiscountComponent } from './patient-discount.component';

describe('PatientDiscountComponent', () => {
  let component: PatientDiscountComponent;
  let fixture: ComponentFixture<PatientDiscountComponent>;
  let http: HttpTestingController;
  let popup: jasmine.Spy;
  let close: jasmine.Spy;

  const data: PatientDiscountDialogData = { patientId: '{abc-123}', doctorId: 'd1', firstName: 'Ali', lastName: 'Khan' };

  beforeEach(async () => {
    popup = spyOn(Swal, 'fire').and.resolveTo({} as SweetAlertResult);
    close = spyOn(matDialogRefStub, 'close');
    await TestBed.configureTestingModule({
      imports: [PatientDiscountComponent],
      providers: [...provideAppTesting(data)],
    }).compileComponents();
    fixture = TestBed.createComponent(PatientDiscountComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the patient name (disabled) and the "Update" wording when a patient id was passed', () => {
    const name = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
    expect(name.value).toBe('AliKhan');
    expect(name.disabled).toBeTrue();
    expect(component.isEdit).toBeTrue();
    expect((fixture.nativeElement.querySelector('button[type="submit"]') as HTMLElement).textContent).toContain('Update Disscount');
  });

  it('keeps the save button disabled and sends nothing until a discount is entered', () => {
    const save = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(save.disabled).toBeTrue();
    component.AddEdit();
    http.expectNone(PatientAppointmentPaths.discount);
    expect(close).not.toHaveBeenCalled();
  });

  it('enables saving once a discount is typed', () => {
    const input = fixture.nativeElement.querySelector('input[formControlName="discountFee"]') as HTMLInputElement;
    input.value = '250';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBeFalse();
  });

  it('saves the discount with the cleaned patient id and the doctor, shows the message and closes with true', () => {
    component.PatientForm.controls.discountFee.setValue(250);
    component.AddEdit();
    const req = http.expectOne(PatientAppointmentPaths.discount);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ discountFee: 250, patientId: 'abc-123', doctorId: 'd1' });
    req.flush({ success: true, message: 'Discount applied', data: null });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Discount applied' }));
    expect(close).toHaveBeenCalledWith(true);
  });

  it('shows the server message and stays open when the discount is refused', () => {
    component.PatientForm.controls.discountFee.setValue(99999);
    component.AddEdit();
    http.expectOne(PatientAppointmentPaths.discount).flush({ success: false, message: 'Discount is larger than the fee', data: null });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Discount is larger than the fee' }));
    expect(close).not.toHaveBeenCalled();
    expect(component.loading()).toBeFalse();
  });

  it('stays open when the request fails', () => {
    component.PatientForm.controls.discountFee.setValue(10);
    component.AddEdit();
    http.expectOne(PatientAppointmentPaths.discount).flush('boom', { status: 500, statusText: 'Server Error' });
    expect(close).not.toHaveBeenCalled();
    expect(component.loading()).toBeFalse();
  });

  it('Cancel closes the dialog without a result', () => {
    (fixture.nativeElement.querySelector('button[type="button"].closeButtonMargin') as HTMLButtonElement).click();
    expect(close).toHaveBeenCalledWith();
  });
});
