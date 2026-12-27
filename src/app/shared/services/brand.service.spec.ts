import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';

import { BRAND_NAME } from '../models/brand';
import { BrandService } from './brand.service';

describe('BrandService', () => {
  let service: BrandService;
  let title: Title;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BrandService);
    title = TestBed.inject(Title);
  });

  it('starts with the Bright Board brand', () => {
    expect(service.brand()).toEqual({ brand: BRAND_NAME.BB, name: 'Bright Board', buildDate: '', version: '1.0.0' });
  });

  it('getBrand() answers the brand, sets the browser title and updates the brand signal', () => {
    let answered = '';
    service.getBrand().subscribe((brand) => (answered = brand.name));

    expect(answered).toBe('Bright Board');
    expect(title.getTitle()).toBe('Bright Board');
    expect(service.brand().buildDate).not.toBe('');
  });

  it('brand$ streams the brand', () => {
    let seen = '';
    const sub = service.brand$.subscribe((brand) => (seen = brand.name));
    TestBed.tick();
    sub.unsubscribe();
    expect(seen).toBe('Bright Board');
  });
});
