import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CoreService } from '../../../../services/core.service';

@Component({
  selector: 'app-branding',
  imports: [RouterLink],
  styles: `
  .d-flex{
    display: flex;
    margin-bottom: -30px;
  }
  .brand-p{
    font-weight: 900;
    font-size: 15pt;
    color: #635bff;
    margin-top: 45px
  }
  .brand-sp{
    font-size: 7pt;
    font-weight: bold;
    position: relative;
    top: -7px;
    left: 42%;
    color: darkorange;
    margin-left: 43px;
  }
  `,
  template: `
    <div class="branding d-flex">
      <a [routerLink]="['/']">
        <img [src]="logoSrc()" class="align-middle m-2 branding-logo" alt="logo" />
      </a>
      @if (!options().sidenavCollapsed) {
        <p class="brand-p">Eye Care</p>
      }
    </div>
    @if (!options().sidenavCollapsed) {
      <span class="brand-sp">EyeCare System</span>
    }
  `,
})
export class BrandingComponent {
  protected readonly options = inject(CoreService).options;
  protected readonly logoSrc = computed(() =>
    this.options().theme === 'dark'
      ? './assets/LogoWithBrand/logo_dark.png'
      : './assets/LogoWithBrand/eye-care-logo.jpg',
  );
}
