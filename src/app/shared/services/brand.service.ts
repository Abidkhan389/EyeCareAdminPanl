import { Injectable, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { Observable, of, tap } from 'rxjs';

import { BRAND_NAME, IBrand } from '../models/brand';

const DEFAULT_BRAND: IBrand = {
  brand: BRAND_NAME.BB,
  name: 'Bright Board',
  buildDate: '',
  version: '1.0.0',
};

@Injectable({
  providedIn: 'root',
})
export class BrandService {
  private readonly browserTitle = inject(Title);
  private readonly state = signal<IBrand>(DEFAULT_BRAND);

  /** The current brand information. */
  readonly brand = this.state.asReadonly();
  /** The same information as a stream. */
  readonly brand$: Observable<IBrand> = toObservable(this.state);

  /** Reads the brand details (there is no backend for them yet, so they are fixed) and applies them. */
  getBrand(): Observable<IBrand> {
    const brand: IBrand = { ...DEFAULT_BRAND, buildDate: Date.now().toString() };
    return of(brand).pipe(tap((value) => this.setBrand(value)));
  }

  /** Sets the brand details and the browser title. */
  private setBrand(brand: IBrand): void {
    this.browserTitle.setTitle(brand.name);
    this.state.set(brand);
  }
}
