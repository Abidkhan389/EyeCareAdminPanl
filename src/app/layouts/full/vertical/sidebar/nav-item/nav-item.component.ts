import { NgClass } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { NavService } from '../../../../../services/nav.service';
import { NavItem } from './nav-item';

@Component({
  selector: 'app-nav-item',
  imports: [MatIconModule, MatListModule, TranslatePipe, NgClass],
  templateUrl: './nav-item.component.html',
  host: { '[attr.aria-expanded]': 'expanded()' },
  // The arrow turns when the menu opens; a CSS transition does what the deprecated
  // @angular/animations trigger did (same 225 ms curve).
  styles: [
    `
      .indicator {
        transition: transform 225ms cubic-bezier(0.4, 0, 0.2, 1);
      }
      .indicator.expanded {
        transform: rotate(180deg);
      }
    `,
  ],
})
export class AppNavItemComponent {
  private readonly router = inject(Router);
  private readonly navService = inject(NavService);

  readonly item = input.required<NavItem>();
  readonly depth = input(0);
  readonly notify = output<void>();

  /** Open when the current URL is under this item's route; a click on a parent toggles it. */
  protected readonly expanded = linkedSignal<{ url: string | undefined; route: string | undefined }, boolean>({
    source: () => ({ url: this.navService.currentUrl(), route: this.item().route }),
    computation: ({ url, route }, previous) =>
      route && url ? url.startsWith(route.startsWith('/') ? route : `/${route}`) : (previous?.value ?? false),
  });

  /** Highlights the entry whose route is the current page (re-evaluated on every navigation). */
  protected readonly isActive = computed(() => {
    this.navService.currentUrl();
    const route = this.item().route;
    return route ? this.router.isActive(route, true) : false;
  });

  protected onItemSelected(item: NavItem): void {
    if (!item.children?.length) {
      if (item.route) {
        this.router.navigate([item.route]);
      }
    } else {
      this.expanded.update((open) => !open);
    }
    window.scroll({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
    if (!this.expanded() && window.innerWidth < 1024) {
      this.notify.emit();
    }
  }

  protected onSubItemSelected(item: NavItem): void {
    if (!item.children?.length && this.expanded() && window.innerWidth < 1024) {
      this.notify.emit();
    }
  }
}
