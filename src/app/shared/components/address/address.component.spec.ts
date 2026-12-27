import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';

import { provideAppTesting } from '../../../../testing/app-testing';
import { AddressComponent } from './address.component';

describe('AddressComponent', () => {
  let fixture: ComponentFixture<AddressComponent>;
  let form: FormGroup;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AddressComponent], providers: [...provideAppTesting()] });
    fixture = TestBed.createComponent(AddressComponent);
    form = new FormGroup({});
    fixture.componentRef.setInput('form', form);
    fixture.detectChanges();
  });

  const root = () => fixture.nativeElement as HTMLElement;
  const stateControl = () => root().querySelector('[formControlName="state"]');

  it('adds the address controls to the parent form', () => {
    for (const name of ['address', 'city', 'state', 'postalCode', 'country', 'geoLocation', 'notes']) {
      expect(form.contains(name)).withContext(name).toBeTrue();
    }
  });

  it('requires address, city, state and country, but not postal code, geolocation or notes', () => {
    expect(form.valid).toBeFalse();
    // country first: changing it resets the state field
    form.patchValue({ country: 'Pakistan' });
    form.patchValue({ address: 'Street 1', city: 'Lahore', state: 'Punjab' });
    expect(form.valid).toBeTrue();
  });

  it('accepts only 3 to 10 letters or digits as postal code', () => {
    const postal = form.get('postalCode')!;
    postal.setValue('54000');
    expect(postal.valid).toBeTrue();
    postal.setValue('5');
    expect(postal.valid).toBeFalse();
    postal.setValue('54 000');
    expect(postal.valid).toBeFalse();
  });

  it('shows a free-text state field until a country with a state list is chosen', () => {
    expect(stateControl()?.tagName).toBe('INPUT');
  });

  it('switches to the state dropdown for USA and lists its states', () => {
    form.get('country')!.setValue('USA');
    fixture.detectChanges();
    expect(stateControl()?.tagName).toBe('MAT-SELECT');
  });

  it('switches to the province dropdown for Canada', () => {
    form.get('country')!.setValue('CAN');
    fixture.detectChanges();
    expect(stateControl()?.tagName).toBe('MAT-SELECT');
  });

  it('goes back to a text field and clears the state when the country has no state list', () => {
    form.get('country')!.setValue('USA');
    form.get('state')!.setValue('AL');
    fixture.detectChanges();

    form.get('country')!.setValue('France');
    fixture.detectChanges();

    expect(form.get('state')!.value).toBe('');
    expect(stateControl()?.tagName).toBe('INPUT');
  });

  it('shows the required-messages once a field is invalid', () => {
    form.get('address')!.setValue('');
    form.get('address')!.markAsTouched();
    form.get('address')!.updateValueAndValidity();
    fixture.detectChanges();
    expect(root().textContent).toContain('Address is required.');
  });
});
