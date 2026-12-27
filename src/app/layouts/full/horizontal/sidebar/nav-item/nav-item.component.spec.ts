import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { provideAppTesting } from '../../../../../../testing/app-testing';
import { NavItem } from '../../../vertical/sidebar/nav-item/nav-item';
import { AppHorizontalNavItemComponent } from './nav-item.component';

@Component({ template: '' })
class PageComponent {}

describe('AppHorizontalNavItemComponent', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppHorizontalNavItemComponent], providers: [...provideAppTesting()] });
    router = TestBed.inject(Router);
    router.resetConfig([{ path: 'starter', component: PageComponent }]);
  });

  function create(item: NavItem): ComponentFixture<AppHorizontalNavItemComponent> {
    const fixture = TestBed.createComponent(AppHorizontalNavItemComponent);
    fixture.componentRef.setInput('item', item);
    fixture.detectChanges();
    return fixture;
  }
  const link = (fixture: ComponentFixture<AppHorizontalNavItemComponent>) =>
    (fixture.nativeElement as HTMLElement).querySelector('a.menuLink') as HTMLElement;

  it('shows the entry and navigates to its route on click', () => {
    const navigate = spyOn(router, 'navigate');
    const fixture = create({ displayName: 'Starter', route: '/starter' });
    expect(link(fixture).textContent).toContain('Starter');

    link(fixture).click();
    expect(navigate).toHaveBeenCalledWith(['/starter']);
  });

  it('marks the entry of the open page as active', async () => {
    const fixture = create({ displayName: 'Starter', route: '/starter' });
    expect(link(fixture).classList).not.toContain('activeMenu');
    await router.navigateByUrl('/starter');
    fixture.detectChanges();
    expect(link(fixture).classList).toContain('activeMenu');
  });

  it('renders the children of a parent entry and does not navigate when the parent is clicked', () => {
    const navigate = spyOn(router, 'navigate');
    const fixture = create({ displayName: 'Group', children: [{ displayName: 'Child', route: '/starter' }] });

    expect((fixture.nativeElement as HTMLElement).querySelectorAll('app-horizontal-nav-item').length).toBe(1);
    link(fixture).click();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('renders nothing for a caption-only entry', () => {
    const fixture = create({ navCap: 'Home' });
    expect(link(fixture)).toBeNull();
  });
});
