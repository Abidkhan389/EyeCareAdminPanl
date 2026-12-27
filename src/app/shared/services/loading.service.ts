import { Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';

/** Whether a full-page spinner should show (see `LoadingComponent`). */
@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  private readonly state = signal(false);

  /** True while the spinner is on. */
  readonly loading = this.state.asReadonly();
  /** The same flag as a stream, for code that still subscribes. */
  readonly loading$ = toObservable(this.state);

  show(): void {
    this.state.set(true);
  }

  hide(): void {
    this.state.set(false);
  }
}
