import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../testing/app-testing';
import { ViewMedicineTypeComponent } from './view-medicine-type.component';

describe('ViewMedicineTypeComponent', () => {
  let component: ViewMedicineTypeComponent;
  let fixture: ComponentFixture<ViewMedicineTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewMedicineTypeComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ViewMedicineTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
