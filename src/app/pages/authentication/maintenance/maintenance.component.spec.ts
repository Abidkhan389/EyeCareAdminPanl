import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../testing/app-testing';
import { AppMaintenanceComponent } from './maintenance.component';

describe('AppMaintenanceComponent', () => {
  it('renders the maintenance notice with a link home', () => {
    TestBed.configureTestingModule({ imports: [AppMaintenanceComponent], providers: [...provideAppTesting()] });
    const fixture = TestBed.createComponent(AppMaintenanceComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('a')?.getAttribute('href')).toBe('/');
    expect(root.textContent?.toLowerCase()).toContain('maintenance');
  });
});
