import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';

import { provideAppTesting } from '../../../../../testing/app-testing';
import { AppBreadcrumbComponent } from './breadcrumb.component';

@Component({ template: '' })
class PageComponent {}

describe('AppBreadcrumbComponent', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppBreadcrumbComponent], providers: [...provideAppTesting()] });
    router = TestBed.inject(Router);
    router.resetConfig([
      {
        path: 'medicine',
        component: PageComponent,
        data: {
          title: 'Medicines',
          urls: [{ title: 'Dashboard', url: '/starter' }, { title: 'Medicines', url: '/medicine' }],
        },
      },
      { path: 'starter', component: PageComponent, data: { title: 'Dashboard 1' } },
      { path: 'plain', component: PageComponent },
    ]);
  });

  async function openPage(url: string) {
    const fixture = TestBed.createComponent(AppBreadcrumbComponent);
    fixture.detectChanges();
    await router.navigateByUrl(url);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows nothing before the first navigation', () => {
    const fixture = TestBed.createComponent(AppBreadcrumbComponent);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('h4')).toBeNull();
  });

  it('shows the page title and the trail of the open page', async () => {
    const root = await openPage('/medicine');
    expect(root.querySelector('h4')?.textContent?.trim()).toBe('Medicines');
    expect(root.querySelector('.breadcrumb-item a')?.textContent?.trim()).toBe('Dashboard');
    expect(root.querySelector('.breadcrumb-item.active')?.textContent?.trim()).toBe('Medicines');
  });

  it('sets the browser tab title', async () => {
    await openPage('/medicine');
    expect(TestBed.inject(Title).getTitle()).toBe('Medicines - Brightboard');
  });

  it('hides the bar on the dashboard pages and on pages without a title', async () => {
    expect((await openPage('/starter')).querySelector('h4')).toBeNull();
    expect((await openPage('/plain')).querySelector('h4')).toBeNull();
  });
});
