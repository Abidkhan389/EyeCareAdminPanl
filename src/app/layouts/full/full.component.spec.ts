import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { SessionService, SessionData } from '../../core/session/session.service';
import { provideAppTesting } from '../../../testing/app-testing';
import { CoreService } from '../../services/core.service';
import { FullComponent } from './full.component';

@Component({ template: '<p class="page">page</p>' })
class PageComponent {}

describe('FullComponent', () => {
  let fixture: ComponentFixture<FullComponent>;
  let router: Router;

  function create(user: SessionData = { roles: ['Admin'], email: 'a@b.co', id: '1' }) {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [FullComponent], providers: [...provideAppTesting()] });
    TestBed.inject(SessionService).save(user);
    router = TestBed.inject(Router);
    router.resetConfig([
      { path: 'starter', component: PageComponent, data: { title: 'Starter' } },
      { path: 'user', component: PageComponent, data: { title: 'Users' } },
    ]);
    fixture = TestBed.createComponent(FullComponent);
    fixture.detectChanges();
  }
  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark-theme', 'light-theme');
  });

  const root = () => fixture.nativeElement as HTMLElement;
  const menu = () => Array.from(root().querySelectorAll('app-nav-item a.menu-list-item')).map((a) => a.textContent?.replace(/\s+/g, ' ').trim());

  it('lists only the menu entries the signed-in role may open', () => {
    create({ roles: ['Admin'], email: 'a@b.co', id: '1' });
    const entries = menu().join('|');
    expect(entries).toContain('User Management');
    expect(entries).toContain('Doctor Availability');
    expect(entries).not.toContain('Patient Appointment');
  });

  it('shows a receptionist the appointment entries but not user management', () => {
    create({ roles: ['Receptionist'], email: 'a@b.co', id: '1' });
    const entries = menu().join('|');
    expect(entries).toContain('Patient Appointment');
    expect(entries).toContain('Patient History');
    expect(entries).not.toContain('User Management');
  });

  it('wraps a regular page in a titled card', async () => {
    create();
    await router.navigateByUrl('/user');
    fixture.detectChanges();

    expect(root().querySelector('mat-card.cardWithShadow mat-card-title')?.textContent?.trim()).toBe('Users');
    expect(root().querySelector('.page')).not.toBeNull();
  });

  it('shows the starter page without the card', async () => {
    create();
    await router.navigateByUrl('/starter');
    fixture.detectChanges();

    expect(root().querySelector('.page')).not.toBeNull();
    expect(root().querySelector('main > mat-card')).toBeNull();
  });

  it('opens the settings drawer from the floating button', () => {
    create();
    expect(root().querySelector('app-customizer')).not.toBeNull();
    expect(root().querySelector('.customizerBtn button')).not.toBeNull();
  });

  it('uses the vertical header and sidebar, then the horizontal ones when the layout setting changes', () => {
    create();
    expect(root().querySelector('app-header')).not.toBeNull();
    expect(root().querySelector('app-horizontal-header')).toBeNull();

    TestBed.inject(CoreService).update({ horizontal: true });
    fixture.detectChanges();

    expect(root().querySelector('app-header')).toBeNull();
    expect(root().querySelector('app-horizontal-header')).not.toBeNull();
  });

  it('collapses the sidebar to the mini version when the setting says so', () => {
    create();
    TestBed.inject(CoreService).update({ sidenavCollapsed: true });
    fixture.detectChanges();
    const container = root().querySelector('mat-sidenav-container') as HTMLElement;
    const mini = container.classList.contains('sidebarNav-mini');
    expect(mini).toBe(window.innerWidth >= 1024);
  });

  it('applies the colour theme class of the settings', () => {
    create();
    TestBed.inject(CoreService).update({ activeTheme: 'purple_theme' });
    fixture.detectChanges();
    expect((root().querySelector('mat-sidenav-container') as HTMLElement).classList).toContain('purple_theme');
  });
});
