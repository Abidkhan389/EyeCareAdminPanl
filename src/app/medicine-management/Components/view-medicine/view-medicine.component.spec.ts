import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';

import { APIPaths } from 'src/app/_common/constant';
import { provideAppTesting } from 'src/testing/app-testing';
import { ViewMedicineComponent } from './view-medicine.component';

const medicine = {
  medicineName: 'Paracetamol',
  medicineTypeName: 'Tablet',
  medicineTypePotencyName: '500mg',
  expiryDate: '2030-01-15T00:00:00',
};

describe('ViewMedicineComponent', () => {
  let fixture: ComponentFixture<ViewMedicineComponent>;
  let http: HttpTestingController;
  let params: BehaviorSubject<Record<string, string>>;
  let fire: jasmine.Spy;

  beforeEach(async () => {
    params = new BehaviorSubject<Record<string, string>>({ id: 'm1' });
    await TestBed.configureTestingModule({
      imports: [ViewMedicineComponent],
      providers: [...provideAppTesting(), { provide: ActivatedRoute, useValue: { params } }],
    }).compileComponents();
    fire = spyOn(Swal, 'fire').and.resolveTo({ isConfirmed: true } as SweetAlertResult);
    fixture = TestBed.createComponent(ViewMedicineComponent);
    http = TestBed.inject(HttpTestingController);
  });

  const byId = () => http.match((r) => r.url === APIPaths.GetMedicineById);
  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('should create', () => {
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders without throwing before the medicine has loaded (regression: expiryDate of undefined)', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(text()).toContain('N/A');
    expect(fixture.componentInstance.loading()).toBeTrue();
  });

  it('asks for the medicine in the route and shows it', () => {
    fixture.detectChanges();
    const [req] = byId();
    expect(req.request.params.get('Id')).toBe('m1');
    req.flush({ success: true, message: '', data: medicine });
    fixture.detectChanges();
    expect(text()).toContain('Paracetamol');
    expect(text()).toContain('Tablet');
    expect(text()).toContain('500mg');
    expect(text()).toContain('2030-01-15');
    expect(fixture.componentInstance.loading()).toBeFalse();
  });

  it('keeps showing N/A and tells the user when the medicine is not found', () => {
    fixture.detectChanges();
    byId()[0].flush({ success: false, message: 'Medicine not found', data: null });
    fixture.detectChanges();
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Medicine not found' }));
    expect(text()).toContain('N/A');
    expect(fixture.componentInstance.loading()).toBeFalse();
  });

  it('shows the server error when the request fails', () => {
    fixture.detectChanges();
    byId()[0].flush('boom', { status: 500, statusText: 'Server Error' });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
    expect(fixture.componentInstance.loading()).toBeFalse();
  });

  it('loads the next medicine when the route id changes', () => {
    fixture.detectChanges();
    byId()[0].flush({ success: true, message: '', data: medicine });
    params.next({ id: 'm2' });
    const [req] = byId();
    expect(req.request.params.get('Id')).toBe('m2');
    req.flush({ success: true, message: '', data: { ...medicine, medicineName: 'Brufen' } });
    fixture.detectChanges();
    expect(text()).toContain('Brufen');
  });

  it('marks an expired medicine red and a far-off one black', () => {
    const component = fixture.componentInstance;
    expect(component.isExpiringSoon('2001-01-01')).toBeTrue();
    expect(component.isExpiringSoon('2999-01-01')).toBeFalse();
    expect(component.isExpiringSoon(undefined)).toBeFalse();
    fixture.detectChanges();
    byId();
  });
});
