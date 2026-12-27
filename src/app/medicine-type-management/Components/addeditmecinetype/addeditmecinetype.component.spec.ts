import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../testing/app-testing';
import { AddeditmecinetypeComponent } from './addeditmecinetype.component';

describe('AddeditmecinetypeComponent', () => {
  let component: AddeditmecinetypeComponent;
  let fixture: ComponentFixture<AddeditmecinetypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddeditmecinetypeComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AddeditmecinetypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('limits the type name to 50 characters, the same as the backend validator', () => {
    const name = component.MedicineTypeForm.get('typeName')!;
    name.setValue('A'.repeat(50));
    expect(name.errors).toBeNull();
    name.setValue('A'.repeat(51));
    expect(name.hasError('maxlength')).toBeTrue();
  });
});
