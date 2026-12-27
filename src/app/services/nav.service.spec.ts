import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { provideAppTesting } from '../../testing/app-testing';
import { NavService } from './nav.service';

@Component({ template: '' })
class PageComponent {}

describe('NavService', () => {
  it('has no URL until the first navigation ends, then follows the router', async () => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    const router = TestBed.inject(Router);
    router.resetConfig([
      { path: 'user', component: PageComponent },
      { path: 'old', redirectTo: 'user' },
    ]);
    const nav = TestBed.inject(NavService);
    expect(nav.currentUrl()).toBeUndefined();

    await router.navigateByUrl('/user');
    expect(nav.currentUrl()).toBe('/user');

    await router.navigateByUrl('/old');
    expect(nav.currentUrl()).toBe('/user');
  });
});
