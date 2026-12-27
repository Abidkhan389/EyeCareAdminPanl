import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { provideAppTesting } from '../../../../../../testing/app-testing';
import { AppNavItemComponent } from './nav-item.component';
import { NavItem } from './nav-item';

@Component({ template: '' })
class PageComponent {}

describe('AppNavItemComponent', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppNavItemComponent], providers: [...provideAppTesting()] });
    router = TestBed.inject(Router);
    router.resetConfig([
      { path: 'medicine', component: PageComponent },
      { path: 'medicine/list', component: PageComponent },
      { path: 'user', component: PageComponent },
    ]);
  });

  function create(item: NavItem): ComponentFixture<AppNavItemComponent> {
    const fixture = TestBed.createComponent(AppNavItemComponent);
    fixture.componentRef.setInput('item', item);
    fixture.detectChanges();
    return fixture;
  }
  const root = (fixture: ComponentFixture<AppNavItemComponent>) => fixture.nativeElement as HTMLElement;
  const link = (fixture: ComponentFixture<AppNavItemComponent>) => root(fixture).querySelector('a.menu-list-item') as HTMLElement;

  it('renders a caption for a nav-cap entry', () => {
    const fixture = create({ navCap: 'Home' });
    expect(root(fixture).querySelector('.caption-text')?.textContent).toBe('Home');
  });

  it('renders the display name of a menu entry', () => {
    const fixture = create({ displayName: 'User Management', iconName: 'mdi:cog-outline', route: '/user' });
    expect(link(fixture).textContent).toContain('User Management');
  });

  it('navigates to the route of a leaf entry when clicked', () => {
    const navigate = spyOn(router, 'navigate');
    const fixture = create({ displayName: 'User Management', route: '/user' });
    link(fixture).click();
    expect(navigate).toHaveBeenCalledWith(['/user']);
  });

  it('highlights the entry of the page that is open', async () => {
    const fixture = create({ displayName: 'User Management', route: '/user' });
    expect(link(fixture).classList).not.toContain('activeMenu');

    await router.navigateByUrl('/user');
    fixture.detectChanges();

    expect(link(fixture).classList).toContain('activeMenu');
  });

  it('opens and closes the children of a parent entry when clicked', () => {
    const fixture = create({
      displayName: 'Medicine',
      route: '/medicine',
      children: [{ displayName: 'Medicine List', route: '/medicine/list' }],
    });
    expect(root(fixture).querySelectorAll('app-nav-item').length).toBe(0);

    link(fixture).click();
    fixture.detectChanges();
    expect(root(fixture).querySelectorAll('app-nav-item').length).toBe(1);
    expect(root(fixture).textContent).toContain('Medicine List');
    expect(link(fixture).classList).toContain('expanded');

    link(fixture).click();
    fixture.detectChanges();
    expect(root(fixture).querySelectorAll('app-nav-item').length).toBe(0);
  });

  it('opens by itself when the current page is under its route', async () => {
    const fixture = create({
      displayName: 'Medicine',
      route: '/medicine',
      children: [{ displayName: 'Medicine List', route: '/medicine/list' }],
    });
    await router.navigateByUrl('/medicine/list');
    fixture.detectChanges();

    expect(root(fixture).querySelectorAll('app-nav-item').length).toBe(1);
  });

  it('tells the sidebar to close after picking a leaf on a narrow screen', () => {
    spyOn(router, 'navigate');
    const fixture = create({ displayName: 'User Management', route: '/user' });
    let notified = 0;
    fixture.componentInstance.notify.subscribe(() => notified++);

    link(fixture).click();

    expect(notified).toBe(window.innerWidth < 1024 ? 1 : 0);
  });
});
