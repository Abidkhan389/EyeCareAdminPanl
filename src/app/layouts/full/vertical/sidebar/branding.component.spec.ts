import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../../testing/app-testing';
import { CoreService } from '../../../../services/core.service';
import { BrandingComponent } from './branding.component';

describe('BrandingComponent', () => {
  function create() {
    TestBed.configureTestingModule({ imports: [BrandingComponent], providers: [...provideAppTesting()] });
    const fixture = TestBed.createComponent(BrandingComponent);
    fixture.detectChanges();
    return fixture;
  }
  const logo = (root: HTMLElement) => root.querySelector('img')?.getAttribute('src');

  it('shows the light logo and the brand name', () => {
    const root = create().nativeElement as HTMLElement;
    expect(logo(root)).toBe('./assets/LogoWithBrand/eye-care-logo.jpg');
    expect(root.querySelector('.brand-p')?.textContent).toBe('Eye Care');
    expect(root.querySelector('.brand-sp')?.textContent).toBe('EyeCare System');
  });

  it('switches to the dark logo when the theme turns dark', () => {
    const fixture = create();
    TestBed.inject(CoreService).update({ theme: 'dark' });
    fixture.detectChanges();
    expect(logo(fixture.nativeElement)).toBe('./assets/LogoWithBrand/logo_dark.png');
  });

  it('hides the brand text when the sidebar is collapsed', () => {
    const fixture = create();
    TestBed.inject(CoreService).update({ sidenavCollapsed: true });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.brand-p')).toBeNull();
    expect((fixture.nativeElement as HTMLElement).querySelector('.brand-sp')).toBeNull();
  });
});
