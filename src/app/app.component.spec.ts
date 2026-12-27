import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../testing/app-testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  it('hosts the router outlet', () => {
    TestBed.configureTestingModule({ imports: [AppComponent], providers: [...provideAppTesting()] });
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('router-outlet')).not.toBeNull();
  });
});
