import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Data, NavigationEnd, Router, RouterLink } from '@angular/router';
import { TablerIconComponent } from 'angular-tabler-icons';
import { filter, map, mergeMap } from 'rxjs/operators';

/** One entry of a route's `data.urls` list. */
interface BreadcrumbUrl {
  title: string;
  url: string;
}

@Component({
  selector: 'app-breadcrumb',
  imports: [TablerIconComponent, RouterLink],
  templateUrl: './breadcrumb.component.html',
})
export class AppBreadcrumbComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly titleService = inject(Title);

  /** The `data` of the deepest active route: `title` and optionally `urls`. */
  protected readonly pageInfo = signal<Data>({});

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => {
          let route = this.activatedRoute;
          while (route.firstChild) {
            route = route.firstChild;
          }
          return route;
        }),
        filter((route) => route.outlet === 'primary'),
        mergeMap((route) => route.data),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((data) => {
        this.titleService.setTitle(data['title'] + ' - Brightboard');
        this.pageInfo.set(data);
      });
  }

  protected urls(): BreadcrumbUrl[] {
    return this.pageInfo()['urls'] ?? [];
  }
}
