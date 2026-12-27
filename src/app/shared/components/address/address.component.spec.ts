import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UntypedFormGroup } from '@angular/forms';

import { provideAppTesting } from 'src/testing/app-testing';
import { AddressComponent } from './address.component';

describe('AddressComponent', () => {
  let component: AddressComponent;
  let fixture: ComponentFixture<AddressComponent>;
  let form: UntypedFormGroup;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddressComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AddressComponent);
    component = fixture.componentInstance;
    // `form` is a required @Input: the parent form this component adds its controls to.
    form = new UntypedFormGroup({});
    fixture.componentRef.setInput('form', form);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('adds the address controls to the parent form', () => {
    for (const name of ['address', 'city', 'state', 'postalCode', 'country']) {
      expect(form.contains(name)).withContext(name).toBeTrue();
    }
  });

  it('requires address, city, state and country', () => {
    expect(form.valid).toBeFalse();
    // country first: changing it resets the state field (see "resets the state" below)
    form.patchValue({ country: 'Pakistan' });
    form.patchValue({ address: 'Street 1', city: 'Lahore', state: 'Punjab' });
    expect(form.valid).toBeTrue();
  });

  it('resets the state when the country changes to one without a state list', () => {
    form.patchValue({ country: 'Pakistan' });
    form.patchValue({ state: 'Punjab' });
    expect(form.get('state')!.value).toBe('Punjab');
    form.patchValue({ country: 'France' });
    expect(form.get('state')!.value).toBe('');
    expect(component.useStateDropdown).toBeFalse();
  });

  it('switches to the state dropdown for USA', () => {
    form.patchValue({ country: 'USA' });
    expect(component.useStateDropdown).toBeTrue();
    expect(component.states.length).toBeGreaterThan(0);
  });
});
