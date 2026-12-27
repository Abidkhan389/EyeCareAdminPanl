import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../../testing/app-testing';
import { CoreService } from '../../../../services/core.service';
import { AppHorizontalHeaderComponent } from './header.component';

describe('AppHorizontalHeaderComponent', () => {
  let fixture: ComponentFixture<AppHorizontalHeaderComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppHorizontalHeaderComponent], providers: [...provideAppTesting()] });
    fixture = TestBed.createComponent(AppHorizontalHeaderComponent);
    fixture.detectChanges();
  });
  afterEach(() => document.documentElement.classList.remove('dark-theme', 'light-theme'));

  const root = () => fixture.nativeElement as HTMLElement;

  it('renders the toolbar with the brand', () => {
    expect(root().querySelector('mat-toolbar.horizontal-topbar')).not.toBeNull();
    expect(root().querySelector('app-branding')).not.toBeNull();
  });

  it('the mobile menu button emits toggleMobileNav', () => {
    const toggled = jasmine.createSpy('toggled');
    fixture.componentInstance.toggleMobileNav.subscribe(toggled);
    (root().querySelector('button.d-lg-none') as HTMLButtonElement).click();
    expect(toggled).toHaveBeenCalledTimes(1);
  });

  it('the theme button switches the theme', () => {
    const core = TestBed.inject(CoreService);
    (root().querySelector('button[aria-label="lightdark"]') as HTMLButtonElement).click();
    expect(core.options().theme).toBe('dark');
  });
});
