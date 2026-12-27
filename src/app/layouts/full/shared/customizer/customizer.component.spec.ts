import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../../testing/app-testing';
import { CoreService } from '../../../../services/core.service';
import { CustomizerComponent } from './customizer.component';

describe('CustomizerComponent', () => {
  let fixture: ComponentFixture<CustomizerComponent>;
  let core: CoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [CustomizerComponent], providers: [...provideAppTesting()] });
    core = TestBed.inject(CoreService);
    fixture = TestBed.createComponent(CustomizerComponent);
    fixture.detectChanges();
  });
  afterEach(() => document.documentElement.classList.remove('dark-theme', 'light-theme'));

  const root = () => fixture.nativeElement as HTMLElement;
  function choose(label: string, nth = 0): void {
    const toggle = Array.from(root().querySelectorAll('mat-button-toggle')).filter((t) => t.textContent?.trim() === label)[nth];
    (toggle?.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
  }

  it('shows the current settings as selected', async () => {
    await fixture.whenStable();
    fixture.detectChanges();
    const selected = Array.from(root().querySelectorAll('mat-button-toggle.mat-button-toggle-checked')).map((t) => t.textContent?.trim());
    expect(selected).toContain('Light');
    expect(selected).toContain('LTR');
    expect(selected).toContain('Vertical');
    expect(selected).toContain('Boxed');
  });

  it('Dark switches the theme of the whole app', () => {
    choose('Dark');
    expect(core.options().theme).toBe('dark');
    expect(document.documentElement.classList).toContain('dark-theme');
  });

  it('RTL, Border, Full container and Minisidebar are written to the settings', () => {
    choose('RTL');
    choose('Border');
    choose('Full', 1); // the second "Full" is the container option
    expect(core.options().dir).toBe('rtl');
    expect(core.options().cardBorder).toBeTrue();
    expect(core.options().boxed).toBeFalse();

    choose('Minisidebar');
    expect(core.options().sidenavCollapsed).toBeTrue();
  });

  it('a colour swatch sets the active theme', () => {
    const swatch = root().querySelector('.theme-circle.green_theme')!.closest('button') as HTMLButtonElement;
    swatch.click();
    fixture.detectChanges();
    expect(core.options().activeTheme).toBe('green_theme');
  });

  it('Horizontal layout removes the sidebar-type choice', () => {
    expect(root().textContent).toContain('Sidebar type');
    choose('Horizontal');
    expect(core.options().horizontal).toBeTrue();
    expect(root().textContent).not.toContain('Sidebar type');
  });
});
