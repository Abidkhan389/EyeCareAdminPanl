import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../testing/app-testing';
import { AppErrorComponent } from './error.component';

describe('AppErrorComponent', () => {
  it('says the page was not found and links to the home page', () => {
    TestBed.configureTestingModule({ imports: [AppErrorComponent], providers: [...provideAppTesting()] });
    const fixture = TestBed.createComponent(AppErrorComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('could not be found');
    expect(root.querySelector('a')?.getAttribute('href')).toBe('/');
  });
});
