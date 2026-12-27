import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../../testing/app-testing';
import { AppHorizontalSidebarComponent } from './sidebar.component';

describe('AppHorizontalSidebarComponent', () => {
  it('renders the menu bar only on wide screens', async () => {
    TestBed.configureTestingModule({ imports: [AppHorizontalSidebarComponent], providers: [...provideAppTesting()] });
    const fixture = TestBed.createComponent(AppHorizontalSidebarComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const wide = window.matchMedia('(min-width: 1100px)').matches;
    expect(root.querySelector('.horizontal-sidebar') !== null).toBe(wide);
    if (wide) {
      expect(root.querySelectorAll('app-horizontal-nav-item').length).toBeGreaterThan(0);
    }
  });
});
