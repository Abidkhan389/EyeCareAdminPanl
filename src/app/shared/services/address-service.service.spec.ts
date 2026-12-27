import { TestBed } from '@angular/core/testing';

import { AddressServiceService } from './address-service.service';

describe('AddressServiceService', () => {
  let service: AddressServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AddressServiceService);
  });

  it('lists the five supported countries', () => {
    expect(service.getCountries().map((c) => c.code)).toEqual(['USA', 'CAN', 'MEX', 'GBR', 'AUS']);
  });

  it('lists the 50 US states and the Canadian provinces', () => {
    expect(service.getStates('USA').length).toBe(50);
    expect(service.getStates('CAN').map((s) => s.code)).toEqual(['ON', 'BC', 'QC']);
  });

  it('answers an empty list for a country without states', () => {
    expect(service.getStates('MEX')).toEqual([]);
  });
});
