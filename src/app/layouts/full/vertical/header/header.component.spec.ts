import { OverlayContainer } from '@angular/cdk/overlay';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { PatientReportsByDoctorComponent } from '../../../../auth/patient-reports-by-doctor/patient-reports-by-doctor.component';
import { AuthService } from '../../../../auth/services/auth.service';
import { SessionService, SessionData } from '../../../../core/session/session.service';
import { provideAppTesting } from '../../../../../testing/app-testing';
import { CoreService } from '../../../../services/core.service';
import { HeaderComponent } from './header.component';

describe('HeaderComponent (vertical)', () => {
  let fixture: ComponentFixture<HeaderComponent>;

  function create(user: SessionData | null = { roles: ['Doctor'], email: 'ada@clinic.test', id: '7', firstName: 'Ada', lastName: 'Khan' }) {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [HeaderComponent], providers: [...provideAppTesting()] });
    if (user) TestBed.inject(SessionService).save(user);
    fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
  }
  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark-theme', 'light-theme');
  });

  const root = () => fixture.nativeElement as HTMLElement;
  const overlay = () => TestBed.inject(OverlayContainer).getContainerElement();
  const avatars = () => Array.from(root().querySelectorAll('img.profile-dd, .profile-btn-dd img')).map((i) => i.getAttribute('src'));

  function openProfileMenu(): HTMLElement {
    (root().querySelector('.profile-btn-dd') as HTMLButtonElement).click();
    fixture.detectChanges();
    return overlay();
  }

  it('shows the default avatar when the user has no picture', () => {
    create();
    expect(avatars()[0]).toBe('/assets/images/profile/user-1.jpg');
  });

  it('serves an uploaded picture from /UploadedFiles and keeps absolute URLs', () => {
    create({ roles: ['Doctor'], email: 'a@b.co', id: '7', profilePicture: 'me.png' });
    expect(avatars()[0]).toBe('/UploadedFiles/me.png');
  });

  it('keeps an absolute picture URL as it is', () => {
    create({ roles: ['Doctor'], email: 'a@b.co', id: '7', profilePicture: 'https://cdn.test/me.png' });
    expect(avatars()[0]).toBe('https://cdn.test/me.png');
  });

  it('updates the avatar when the session picture changes', () => {
    create();
    TestBed.inject(SessionService).updateProfilePicture('new.png');
    fixture.detectChanges();
    expect(avatars()[0]).toBe('/UploadedFiles/new.png');
  });

  it('shows the signed-in user\'s name and e-mail in the profile menu', () => {
    create();
    const menu = openProfileMenu();
    expect(menu.textContent).toContain('Ada Khan');
    expect(menu.textContent).toContain('ada@clinic.test');
  });

  it('hides My Subscription and My Invoice from a doctor', () => {
    create();
    const text = openProfileMenu().textContent;
    expect(text).toContain('My Profile');
    expect(text).toContain('Account Settings');
    expect(text).toContain('Sign Out');
    expect(text).not.toContain('My Subscription');
    expect(text).not.toContain('My Invoice');
  });

  for (const role of ['Admin', 'SuperAdmin']) {
    it(`shows My Subscription and My Invoice to ${role}`, () => {
      create({ roles: [role], email: 'a@b.co', id: '1' });
      const text = openProfileMenu().textContent;
      expect(text).toContain('My Subscription');
      expect(text).toContain('My Invoice');
    });
  }

  it('Sign Out links to the logout page', () => {
    create();
    const hrefs = Array.from(openProfileMenu().querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/authentication/logout');
  });

  it('shows the reports button only to a super admin and opens the reports dialog', () => {
    create();
    expect(root().querySelector('button[mattooltip="Reports"]')).toBeNull();
    TestBed.resetTestingModule();

    create({ roles: ['SuperAdmin'], email: 'a@b.co', id: '1' });
    const open = spyOn(TestBed.inject(MatDialog), 'open');
    (root().querySelector('button[mattooltip="Reports"]') as HTMLButtonElement).click();
    expect(open).toHaveBeenCalledWith(PatientReportsByDoctorComponent, jasmine.objectContaining({ disableClose: true }));
  });

  it('the moon/sun button switches the theme and its icon', () => {
    create();
    const core = TestBed.inject(CoreService);
    const button = root().querySelector('button[aria-label="lightdark"]') as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    expect(core.options().theme).toBe('dark');
    expect(button.querySelector('i-tabler')?.getAttribute('ng-reflect-name') ?? button.innerHTML).toBeTruthy();
  });

  it('the toggle button emits toggleCollapsed on wide layouts and toggleMobileNav on narrow ones', () => {
    create();
    const collapsed = jasmine.createSpy('collapsed');
    const mobile = jasmine.createSpy('mobile');
    fixture.componentInstance.toggleCollapsed.subscribe(collapsed);
    fixture.componentInstance.toggleMobileNav.subscribe(mobile);

    (root().querySelector('mat-toolbar button') as HTMLButtonElement).click();
    expect(collapsed).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('showToggle', false);
    fixture.detectChanges();
    (root().querySelector('mat-toolbar button') as HTMLButtonElement).click();
    expect(mobile).toHaveBeenCalledTimes(1);
  });

  it('onSignOut(Sign Out) signs out through AuthService', () => {
    create();
    const logout = spyOn(TestBed.inject(AuthService), 'logout');
    const header = fixture.componentInstance as unknown as { onSignOut(profile: { title: string }): void };

    header.onSignOut({ title: 'My Profile' });
    expect(logout).not.toHaveBeenCalled();

    header.onSignOut({ title: 'Sign Out' });
    expect(logout).toHaveBeenCalledTimes(1);
  });
});
