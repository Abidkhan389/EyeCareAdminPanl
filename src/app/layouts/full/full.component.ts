import { BreakpointObserver } from '@angular/cdk/layout';
import { NgClass } from '@angular/common';
import { Component, DestroyRef, ViewEncapsulation, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenav, MatSidenavContent, MatSidenavModule } from '@angular/material/sidenav';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { TablerIconComponent } from 'angular-tabler-icons';
import { NgScrollbar } from 'ngx-scrollbar';
import { filter, map, mergeMap } from 'rxjs/operators';

import { SessionService } from '../../core/session/session.service';
import { CoreService } from '../../services/core.service';
import { AppHorizontalHeaderComponent } from './horizontal/header/header.component';
import { AppHorizontalSidebarComponent } from './horizontal/sidebar/sidebar.component';
import { AppBreadcrumbComponent } from './shared/breadcrumb/breadcrumb.component';
import { CustomizerComponent } from './shared/customizer/customizer.component';
import { HeaderComponent } from './vertical/header/header.component';
import { AppNavItemComponent } from './vertical/sidebar/nav-item/nav-item.component';
import { NavItem } from './vertical/sidebar/nav-item/nav-item';
import { SidebarComponent } from './vertical/sidebar/sidebar.component';
import { navItems } from './vertical/sidebar/sidebar-data';

const TABLET_VIEW = 'screen and (min-width: 769px) and (max-width: 1024px)';
const MONITOR_VIEW = 'screen and (min-width: 1024px)';
const BELOWMONITOR = 'screen and (max-width: 1023px)';
const MOBILE_VIEW = 'screen and (max-width: 768px)';

// for mobile app sidebar
interface MobileApp {
  id: number;
  color: string;
  icon: string;
  title: string;
  subtitle: string;
  link: string;
}

@Component({
  selector: 'app-full',
  imports: [
    AppNavItemComponent,
    SidebarComponent,
    HeaderComponent,
    AppHorizontalHeaderComponent,
    AppHorizontalSidebarComponent,
    AppBreadcrumbComponent,
    CustomizerComponent,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatSidenavModule,
    MatListModule,
    MatDividerModule,
    TablerIconComponent,
    NgScrollbar,
    RouterLink,
    RouterOutlet,
    NgClass,
  ],
  templateUrl: './full.component.html',
  styleUrls: [],
  encapsulation: ViewEncapsulation.None,
})
export class FullComponent {
  private readonly settings = inject(CoreService);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly session = inject(SessionService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly navItems = navItems;
  protected readonly options = this.settings.options;

  protected readonly sidenav = viewChild<MatSidenav>('leftsidenav');
  private readonly content = viewChild<MatSidenavContent>('content');

  /** True below 1024px: the sidebar slides over the page instead of sitting beside it. */
  /** True below 1024px: the sidebar slides over the page instead of sitting beside it, and the mobile header and sidebar show. */
  protected readonly resView = signal(false);
  protected readonly isOver = this.resView.asReadonly();
  protected readonly isTablet = this.resView.asReadonly();

  protected readonly pageTitle = signal<string | undefined>(undefined);
  protected readonly currentRoute = signal('');

  private readonly userRoles = computed(() => this.session.user().roles);

  // for mobile app sidebar
  protected readonly apps: MobileApp[] = [
    {
      id: 1,
      icon: 'solar:chat-line-line-duotone',
      color: 'primary',
      title: 'Chat Application',
      subtitle: 'Messages & Emails',
      link: '/apps/chat',
    },
    {
      id: 2,
      icon: 'solar:checklist-minimalistic-line-duotone',
      color: 'accent',
      title: 'Todo App',
      subtitle: 'Completed task',
      link: '/apps/todo',
    },
    {
      id: 3,
      icon: 'solar:bill-list-line-duotone',
      color: 'success',
      title: 'Invoice App',
      subtitle: 'Get latest invoice',
      link: '/apps/invoice',
    },
    {
      id: 4,
      icon: 'solar:calendar-line-duotone',
      color: 'error',
      title: 'Calendar App',
      subtitle: 'Get Dates',
      link: '/apps/calendar',
    },
    {
      id: 5,
      icon: 'solar:smartphone-2-line-duotone',
      color: 'warning',
      title: 'Contact Application',
      subtitle: '2 Unsaved Contacts',
      link: '/apps/contacts',
    },
    {
      id: 6,
      icon: 'solar:ticket-line-duotone',
      color: 'primary',
      title: 'Tickets App',
      subtitle: 'Create new ticket',
      link: '/apps/tickets',
    },
    {
      id: 7,
      icon: 'solar:letter-line-duotone',
      color: 'accent',
      title: 'Email App',
      subtitle: 'Get new emails',
      link: '/apps/email/inbox',
    },
    {
      id: 8,
      icon: 'solar:book-2-line-duotone',
      color: 'warning',
      title: 'Courses',
      subtitle: 'Create new course',
      link: '/apps/courses',
    },
  ];

  constructor() {
    inject(BreakpointObserver)
      .observe([MOBILE_VIEW, TABLET_VIEW, MONITOR_VIEW, BELOWMONITOR])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((state) => {
        const changes = { sidenavOpened: true, sidenavCollapsed: this.options().sidenavCollapsed };
        // The sidebar starts open whenever the layout changes; a collapsed one only collapses further on tablets.
        if (!changes.sidenavCollapsed) {
          changes.sidenavCollapsed = state.breakpoints[TABLET_VIEW];
        }
        this.settings.update(changes);
        this.resView.set(state.breakpoints[BELOWMONITOR]);
      });

    const navigationEnd = this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef),
    );

    // Scroll to the top after every navigation.
    navigationEnd.subscribe(() => this.content()?.scrollTo({ top: 0 }));

    navigationEnd
      .pipe(
        map(() => {
          let route = this.activatedRoute;
          while (route.firstChild) {
            route = route.firstChild;
          }
          this.currentRoute.set(
            route.snapshot.pathFromRoot.map((r) => r.routeConfig?.path).find((path) => path) ?? '',
          );
          return route;
        }),
        filter((route) => route.outlet === 'primary'),
        mergeMap((route) => route.data),
      )
      .subscribe((data) => this.pageTitle.set(data['title']));
  }

  protected canView(item: NavItem): boolean {
    return item.allowedRoles?.some((role) => this.userRoles().includes(role)) ?? false;
  }

  protected toggleCollapsed(): void {
    this.settings.update({ sidenavCollapsed: !this.options().sidenavCollapsed });
  }

  protected onSidenavOpenedChange(isOpened: boolean): void {
    this.settings.update({ sidenavOpened: isOpened });
  }
}
