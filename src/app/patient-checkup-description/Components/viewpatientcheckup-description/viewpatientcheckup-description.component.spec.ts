import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';
import { Subject } from 'rxjs';

import { PatientCheckupPaths } from '../../Services/patient-check-up-description.service';
import { provideAppTesting } from '../../../../testing/app-testing';
import { ViewpatientcheckupDescriptionComponent } from './viewpatientcheckup-description.component';

describe('ViewpatientcheckupDescriptionComponent', () => {
  let component: ViewpatientcheckupDescriptionComponent;
  let fixture: ComponentFixture<ViewpatientcheckupDescriptionComponent>;
  let http: HttpTestingController;
  let params: Subject<{ id: string }>;
  let popup: jasmine.Spy;

  const history = {
    prescriptionId: 'rx1', firstName: 'Ali', lastName: 'Khan', cnic: '35201-1234567-1', city: 'Lahore', phoneNumber: '03001234567',
    age: 30, complaint: 'Blurred vision', diagnosis: 'Dry eye', plan: 'Eye drops', createdAt: '2030-01-07T00:00:00',
    leftVision: '6/6', rightVision: '6/9', rightEOM: 'Restricted',
    medicine: [
      { medicineName: 'Panadol', potency: '500mg', morning: true, afternoon: false, evening: null, night: true, durationInDays: 5 },
      { medicineName: 'Eye drops', potency: '1g', morning: false, durationInDays: null },
    ],
  };
  const byId = (id: string) => http.expectOne((r) => r.url === PatientCheckupPaths.getByIdForHistory && r.body.id === id);
  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  beforeEach(async () => {
    popup = spyOn(Swal, 'fire').and.resolveTo({} as SweetAlertResult);
    params = new Subject<{ id: string }>();
    await TestBed.configureTestingModule({
      imports: [ViewpatientcheckupDescriptionComponent],
      providers: [...provideAppTesting(), { provide: ActivatedRoute, useValue: { params } }],
    }).compileComponents();
    fixture = TestBed.createComponent(ViewpatientcheckupDescriptionComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the prescription named in the route and shows the patient, the exam, the notes and the medicines', () => {
    params.next({ id: 'rx1' });
    expect(component.loading()).toBeTrue();
    byId('rx1').flush({ success: true, message: '', data: history });
    fixture.detectChanges();

    expect(component.loading()).toBeFalse();
    for (const expected of ['Ali', 'Khan', '35201-1234567-1', 'Lahore', '03001234567', '6/6', '6/9', 'Restricted', 'Blurred vision', 'Dry eye', 'Eye drops', 'Panadol']) {
      expect(text()).withContext(expected).toContain(expected);
    }
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
    expect(text()).not.toContain('No medicine data available.');
  });

  it('says so when the prescription has no medicines', () => {
    params.next({ id: 'rx1' });
    byId('rx1').flush({ success: true, message: '', data: { ...history, medicine: [] } });
    fixture.detectChanges();
    expect(text()).toContain('No medicine data available.');
  });

  it('loads again when the route id changes', () => {
    params.next({ id: 'rx1' });
    byId('rx1').flush({ success: true, message: '', data: history });
    params.next({ id: 'rx2' });
    byId('rx2').flush({ success: true, message: '', data: { ...history, firstName: 'Zara' } });
    fixture.detectChanges();
    expect(text()).toContain('Zara');
  });

  it('shows "Internal Server Error" and stops loading when the request fails', () => {
    params.next({ id: 'rx1' });
    byId('rx1').flush('boom', { status: 500, statusText: 'Server Error' });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
    expect(component.loading()).toBeFalse();
  });
});
