import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';

import { provideAppTesting } from 'src/testing/app-testing';
import { ViewMedicineComponent } from './view-medicine.component';

describe('ViewMedicineComponent', () => {
  let fixture: ComponentFixture<ViewMedicineComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewMedicineComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(ViewMedicineComponent);
    http = TestBed.inject(HttpTestingController);
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders without throwing before the medicine has loaded (regression: expiryDate of undefined)', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('N/A');
  });

  it('shows the loaded medicine', () => {
    fixture.componentInstance.medicineDetail = { medicineName: 'Paracetamol', expiryDate: '2030-01-15T00:00:00' };
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Paracetamol');
    expect(text).toContain('2030-01-15');
    http.match(() => true); // the component asks the API on init; nothing to answer here
  });
});
