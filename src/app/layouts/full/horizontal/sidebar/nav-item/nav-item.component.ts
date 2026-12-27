import { NgClass } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

import { NavService } from '../../../../../services/nav.service';
import { NavItem } from '../../../vertical/sidebar/nav-item/nav-item';

@Component({
  selector: 'app-horizontal-nav-item',
  imports: [MatIconModule, NgClass],
  templateUrl: './nav-item.component.html',
})
export class AppHorizontalNavItemComponent {
  private readonly router = inject(Router);
  private readonly navService = inject(NavService);

  readonly item = input.required<NavItem>();

  /** Highlights the entry whose route is the current page (re-evaluated on every navigation). */
  protected readonly isActive = computed(() => {
    this.navService.currentUrl();
    const route = this.item().route;
    return route ? this.router.isActive(route, true) : false;
  });

  protected onItemSelected(item: NavItem): void {
    if (!item.children?.length && item.route) {
      this.router.navigate([item.route]);
    }
  }
}
