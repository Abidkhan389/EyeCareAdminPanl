import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../testing/app-testing';
import { CoreService } from '../../services/core.service';
import { BlankComponent } from './blank.component';

describe('BlankComponent', () => {
  function create() {
    TestBed.configureTestingModule({ imports: [BlankComponent], providers: [...provideAppTesting()] });
    const fixture = TestBed.createComponent(BlankComponent);
    fixture.detectChanges();
    return fixture;
  }
  const container = (root: HTMLElement) => root.querySelector('mat-sidenav-container') as HTMLElement;

  it('wraps the router outlet in the themed container', () => {
    const fixture = create();
    expect(container(fixture.nativeElement).querySelector('router-outlet')).not.toBeNull();
    expect(container(fixture.nativeElement).classList).toContain('blue_theme');
  });

  it('follows the colour theme and direction of the settings', () => {
    const fixture = create();
    TestBed.inject(CoreService).update({ activeTheme: 'green_theme', dir: 'rtl' });
    fixture.detectChanges();

    expect(container(fixture.nativeElement).classList).toContain('green_theme');
    expect(container(fixture.nativeElement).classList).not.toContain('blue_theme');
    expect(container(fixture.nativeElement).getAttribute('dir')).toBe('rtl');
  });
});
