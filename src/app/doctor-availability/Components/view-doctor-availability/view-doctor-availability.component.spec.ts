import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { APIPaths, ResultMessages } from 'src/app/_common/constant';
import { provideAppTesting } from 'src/testing/app-testing';
import { ViewDoctorAvailabilityComponent } from './view-doctor-availability.component';

const record = (over: object = {}) => ({
  availabilityId: 'a-1',
  doctorId: 'd-1',
  doctorName: 'Dr A',
  dayId: 2,
  dayName: 'Tuesday',
  appointmentDurationMinutes: 20,
  doctorTimeSlots: [
    { startTime: '09:00', endTime: '12:30' },
    { startTime: '00:15', endTime: '13:00' },
  ],
  createdAt: '',
  status: 1,
  ...over,
});

describe('ViewDoctorAvailabilityComponent', () => {
  let fixture: ComponentFixture<ViewDoctorAvailabilityComponent>;
  let component: ViewDoctorAvailabilityComponent;
  let http: HttpTestingController;
  let params: BehaviorSubject<Record<string, string>>;
  let fire: jasmine.Spy;

  const byId = (r: { url: string }) => r.url === APIPaths.getByIdDoctorAvaibality;
  const text = () => (fixture.nativeElement as HTMLElement).textContent?.replace(/\s+/g, ' ') ?? '';

  beforeEach(async () => {
    params = new BehaviorSubject<Record<string, string>>({ id: 'a-1' });
    await TestBed.configureTestingModule({
      imports: [ViewDoctorAvailabilityComponent],
      providers: [
        ...provideAppTesting(),
        { provide: ActivatedRoute, useValue: { params, paramMap: params.asObservable(), snapshot: { paramMap: convertToParamMap({ id: 'a-1' }) } } },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    fixture = TestBed.createComponent(ViewDoctorAvailabilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('should create', () => {
    http.expectOne(byId).flush({ success: true, message: '', data: record() });
    expect(component).toBeTruthy();
  });

  it('loads the availability of the route id and shows a spinner meanwhile', () => {
    expect(fixture.nativeElement.querySelector('mat-spinner')).not.toBeNull();
    const req = http.expectOne(byId);
    expect(req.request.params.get('Id')).toBe('a-1');
    req.flush({ success: true, message: '', data: record() });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeNull();
  });

  it('shows the record with the slots in 12-hour time', () => {
    http.expectOne(byId).flush({ success: true, message: '', data: record() });
    fixture.detectChanges();

    expect(text()).toContain('Doctor ID: d-1');
    expect(text()).toContain('Doctor Name: Dr A');
    expect(text()).toContain('Time Duration: 20 Mints');
    expect(text()).toContain('Day ID: 2');
    expect(text()).toContain('Day Name: Tuesday');
    expect(text()).toContain('Start Time: 9:00 AMEnd Time: 12:30 PM');
    expect(text()).toContain('Start Time: 12:15 AMEnd Time: 1:00 PM');
  });

  it('shows 0 (Sunday) as the day id, not N/A', () => {
    http.expectOne(byId).flush({ success: true, message: '', data: record({ dayId: 0, dayName: 'Sunday' }) });
    fixture.detectChanges();
    expect(text()).toContain('Day ID: 0');
  });

  it('shows N/A before anything is loaded and keeps it when the record is not found', () => {
    http.expectOne(byId).flush({ success: false, message: 'Not found', data: null });
    fixture.detectChanges();
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Not found' }));
    expect(text()).toContain('Doctor Name: N/A');
    expect(component.loading()).toBeFalse();
  });

  it('shows the server error text when the request fails', () => {
    http.expectOne(byId).flush('x', { status: 500, statusText: 'Server Error' });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: ResultMessages.serverError }));
    expect(component.loading()).toBeFalse();
  });

  it('reloads when the route id changes', () => {
    http.expectOne(byId).flush({ success: true, message: '', data: record() });
    params.next({ id: 'a-2' });
    const req = http.expectOne(byId);
    expect(req.request.params.get('Id')).toBe('a-2');
    req.flush({ success: true, message: '', data: record({ doctorName: 'Dr Z' }) });
    fixture.detectChanges();
    expect(text()).toContain('Dr Z');
  });

  it('converts 24-hour times', () => {
    http.expectOne(byId).flush({ success: true, message: '', data: record() });
    expect(component.convertTo12HourFormat('')).toBe('');
    expect(component.convertTo12HourFormat('12:00')).toBe('12:00 PM');
    expect(component.convertTo12HourFormat('00:00')).toBe('12:00 AM');
    expect(component.convertTo12HourFormat('23:59')).toBe('11:59 PM');
  });
});

