import { TestBed } from '@angular/core/testing';

import { LoadingService } from './loading.service';

describe('LoadingService', () => {
  let service: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoadingService);
  });

  it('is off until show() is called', () => {
    expect(service.loading()).toBeFalse();
  });

  it('show() turns the spinner on and hide() turns it off', () => {
    service.show();
    expect(service.loading()).toBeTrue();
    service.hide();
    expect(service.loading()).toBeFalse();
  });

  it('loading$ streams the changes', async () => {
    const seen: boolean[] = [];
    const sub = service.loading$.subscribe((value) => seen.push(value));
    TestBed.tick();
    service.show();
    TestBed.tick();
    service.hide();
    TestBed.tick();
    sub.unsubscribe();
    expect(seen).toEqual([false, true, false]);
  });
});
