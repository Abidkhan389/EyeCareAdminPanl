import { BreakpointObserver } from '@angular/cdk/layout';
import { NgClass } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { map } from 'rxjs';

import { AppHorizontalNavItemComponent } from './nav-item/nav-item.component';
import { navItems } from './sidebar-data';

@Component({
  selector: 'app-horizontal-sidebar',
  imports: [AppHorizontalNavItemComponent, NgClass],
  templateUrl: './sidebar.component.html',
})
export class AppHorizontalSidebarComponent {
  private readonly router = inject(Router);

  protected readonly navItems = navItems;
  /** First URL segment of the current page, to mark the matching top-level entry. */
  protected readonly parentActive = signal('');

  /** True when the window is wide enough (1100px) to show the menu bar. */
  protected readonly wide = toSignal(
    inject(BreakpointObserver)
      .observe('(min-width: 1100px)')
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  constructor() {
    this.router.events
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.parentActive.set(this.router.url.split('/')[1]));
  }
}
