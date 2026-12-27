import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';
import { Subject } from 'rxjs';

import { provideAppTesting } from '../../../../testing/app-testing';
import { PatientAppointmentPaths } from '../../Services/patient-appointment.service';
import { ViewPatientAppointmentComponent } from './view-patient-appointment.component';

describe('ViewPatientAppointmentComponent', () => {
  let component: ViewPatientAppointmentComponent;
  let fixture: ComponentFixture<ViewPatientAppointmentComponent>;
  let http: HttpTestingController;
  let params: Subject<{ id: string }>;
  let popup: jasmine.Spy;

  const detail = {
    patientId: 'p1', firstName: 'Ali', lastName: 'Khan', gender: 'Male', cnic: '35201-1234567-1', city: 'Lahore',
    phoneNumber: '03001234567', doctorName: 'Dr Sara', timeSlot: '09:00 AM', appoitmentDate: '2030-01-07T00:00:00', age: 30,
  };
  const byId = (id: string) => http.expectOne((r) => r.url === PatientAppointmentPaths.getById && r.params.get('PatientId') === id);
  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  beforeEach(async () => {
    popup = spyOn(Swal, 'fire').and.resolveTo({} as SweetAlertResult);
    params = new Subject<{ id: string }>();
    await TestBed.configureTestingModule({
      imports: [ViewPatientAppointmentComponent],
      providers: [...provideAppTesting(), { provide: ActivatedRoute, useValue: { params } }],
    }).compileComponents();
    fixture = TestBed.createComponent(ViewPatientAppointmentComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the appointment named in the route and shows its details', () => {
    params.next({ id: 'p1' });
    expect(component.loading()).toBeTrue();
    byId('p1').flush({ success: true, message: '', data: detail });
    fixture.detectChanges();

    expect(component.loading()).toBeFalse();
    for (const expected of ['Ali', 'Khan', 'Male', '35201-1234567-1', 'Lahore', '03001234567', 'Dr Sara', '09:00 AM', '07/01/2030', '30']) {
      expect(text()).withContext(expected).toContain(expected);
    }
    expect(text()).not.toContain('N/A');
  });

  it('shows N/A for fields the server left empty', () => {
    params.next({ id: 'p1' });
    byId('p1').flush({ success: true, message: '', data: { ...detail, city: null, doctorName: null } });
    fixture.detectChanges();
    expect((text().match(/N\/A/g) ?? []).length).toBe(2);
  });

  it('shows N/A everywhere and no popup while nothing has loaded', () => {
    fixture.detectChanges();
    expect((text().match(/N\/A/g) ?? []).length).toBe(10);
    expect(popup).not.toHaveBeenCalled();
  });

  it('loads again when the route id changes', () => {
    params.next({ id: 'p1' });
    byId('p1').flush({ success: true, message: '', data: detail });
    params.next({ id: 'p2' });
    byId('p2').flush({ success: true, message: '', data: { ...detail, firstName: 'Zara' } });
    fixture.detectChanges();
    expect(text()).toContain('Zara');
  });

  it('shows "Internal Server Error" and stops loading when the request fails', () => {
    params.next({ id: 'p1' });
    byId('p1').flush('boom', { status: 500, statusText: 'Server Error' });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
    expect(component.loading()).toBeFalse();
  });
});
