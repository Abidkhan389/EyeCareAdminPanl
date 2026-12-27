import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../../testing/app-testing';
import { PatientDiscountComponent } from './patient-discount.component';

describe('PatientDiscountComponent', () => {
  let component: PatientDiscountComponent;
  let fixture: ComponentFixture<PatientDiscountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientDiscountComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(PatientDiscountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
