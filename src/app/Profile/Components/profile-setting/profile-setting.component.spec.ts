import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from '../../../../testing/app-testing';
import { environment } from '../../../../environments/environment';
import { SessionService } from '../../../core/session/session.service';
import { UserProfile } from '../../models/user-profile.models';
import { ProfileSettingComponent } from './profile-setting.component';

const administrator = environment.baseUrl + 'Administrator';

const profile = (over: Partial<UserProfile> = {}): UserProfile => ({
  userId: 'u1',
  emailorPhoneNumber: 'ali@example.com',
  firstName: 'Ali',
  lastName: 'Khan',
  profilePicture: 'ali.png',
  phoneNumber: '03001234567',
  ...over,
});

describe('ProfileSettingComponent', () => {
  let http: HttpTestingController;
  let fire: jasmine.Spy;
  let query: BehaviorSubject<Record<string, string>>;
  let fixture: ComponentFixture<ProfileSettingComponent>;
  let component: ProfileSettingComponent;

  const host = (): HTMLElement => fixture.nativeElement;

  const create = (roles: string[] = ['Doctor'], tab?: string) => {
    query = new BehaviorSubject<Record<string, string>>(tab ? { tab } : {});
    TestBed.configureTestingModule({
      imports: [ProfileSettingComponent],
      providers: [
        ...provideAppTesting(),
        { provide: ActivatedRoute, useValue: { queryParams: query } },
        { provide: SessionService, useValue: { read: () => ({ id: 'u1', userName: 'ali@example.com', roles }), hasAnyRole: (allowed: string[]) => allowed.some((r) => roles.includes(r)) } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    fixture = TestBed.createComponent(ProfileSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };
  const answerProfile = (data: UserProfile | null = profile(), success = true) => {
    http.expectOne(`${administrator}/GetUserProfileByEmailAndId`).flush({ success, message: success ? '' : 'No profile', data });
    fixture.detectChanges();
  };
  const save = () => {
    component.onFormSubmit();
    return http.expectOne(`${administrator}/UpdateUserProfile`);
  };

  afterEach(() => http.verify());

  describe('loading the profile', () => {
    it('should create and ask for the signed-in user (from the session)', () => {
      create();
      const req = http.expectOne(`${administrator}/GetUserProfileByEmailAndId`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ emailOrPhoneNumber: 'ali@example.com', userId: 'u1' });
      expect(component).toBeTruthy();
      req.flush({ success: true, message: '', data: profile() });
    });

    it('fills in the form, locks the email and shows the stored picture', () => {
      create();
      answerProfile();

      const form = component.UserForm;
      expect(form.controls.firstName.value).toBe('Ali');
      expect(form.controls.lastName.value).toBe('Khan');
      expect(form.controls.phoneNumber.value).toBe('03001234567');
      expect(form.controls.emailorPhoneNumber.value).toBe('ali@example.com');
      expect(form.controls.emailorPhoneNumber.disabled).toBeTrue();
      expect(component.profilePicture()).toBe('/UploadedFiles/ali.png');
      expect((host().querySelector('img.rounded-circle') as HTMLImageElement).getAttribute('src')).toBe('/UploadedFiles/ali.png');
      expect(host().querySelector('mat-spinner')).toBeNull();
    });

    it('shows the default picture when the user has none', () => {
      create();
      answerProfile(profile({ profilePicture: null }));
      expect(component.profilePicture()).toBe('/assets/images/profile/user-1.jpg');
      expect(component.UserForm.controls.profilePicture.value).toBe('');
    });

    it('leaves the form empty when the answer is a failure, and does not crash when the request fails', () => {
      create();
      answerProfile(null, false);
      expect(component.UserForm.controls.firstName.value).toBe('');
    });

    it('stops the spinner when the request fails', () => {
      create();
      http.expectOne(`${administrator}/GetUserProfileByEmailAndId`).flush('x', { status: 500, statusText: 'Server Error' });
      expect(component.isLoading()).toBeFalse();
    });
  });

  describe('tabs', () => {
    it('shows the Profile, Notifications and Security tabs and starts on the first', () => {
      create();
      answerProfile();
      const labels = Array.from(host().querySelectorAll('.mat-mdc-tab')).map((t) => t.textContent?.trim());
      expect(labels.length).toBe(3);
      expect(labels[0]).toContain('Profile');
      expect(labels[1]).toContain('Notifications');
      expect(labels[2]).toContain('Security');
      expect(component.selectedIndex()).toBe(0);
    });

    for (const [tab, index] of [['profile', 0], ['subscription', 1], ['security', 3], ['invoice', 4], ['unknown', 0]] as const) {
      it(`?tab=${tab} selects tab index ${index}`, () => {
        create(['Doctor'], tab);
        answerProfile();
        expect(component.selectedIndex()).toBe(index);
      });
    }

    it('follows the query string when it changes', () => {
      create();
      answerProfile();
      query.next({ tab: 'subscription' });
      expect(component.selectedIndex()).toBe(1);
    });
  });

  describe('role check', () => {
    it('is true for Admin and SuperAdmin and false for other roles', () => {
      create(['Admin']);
      expect(component.isAdminOrSuperAdmin()).toBeTrue();
      http.expectOne(`${administrator}/GetUserProfileByEmailAndId`).flush({ success: true, message: '', data: profile() });
    });

    it('is true for SuperAdmin', () => {
      create(['SuperAdmin']);
      expect(component.isAdminOrSuperAdmin()).toBeTrue();
      http.expectOne(`${administrator}/GetUserProfileByEmailAndId`).flush({ success: true, message: '', data: profile() });
    });

    it('is false for Doctor', () => {
      create(['Doctor']);
      expect(component.isAdminOrSuperAdmin()).toBeFalse();
      http.expectOne(`${administrator}/GetUserProfileByEmailAndId`).flush({ success: true, message: '', data: profile() });
    });
  });

  describe('password fields', () => {
    beforeEach(() => {
      create();
      answerProfile();
    });

    it('hides the passwords until the eye is clicked', () => {
      const field = () => host().querySelector('input[formControlName=oldPassword]') as HTMLInputElement;
      expect(field().type).toBe('password');
      (field().closest('mat-form-field')!.querySelector('button') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(component.hidePassword()).toBeFalse();
      expect(field().type).toBe('text');
    });

    it('rejects a weak new password and accepts a strong one', () => {
      const ctrl = component.UserForm.controls.newPassword;
      ctrl.setValue('abcd');
      expect(ctrl.hasError('pattern')).toBeTrue();
      ctrl.setValue('Abcd@1234');
      expect(ctrl.valid).toBeTrue();
    });

    it('flags a confirmation that differs from the new password', () => {
      component.UserForm.patchValue({ newPassword: 'Abcd@1234', confirmNewPassword: 'Abcd@12345' });
      expect(component.UserForm.controls.confirmNewPassword.hasError('passwordMismatch')).toBeTrue();
      component.UserForm.patchValue({ confirmNewPassword: 'Abcd@1234' });
      expect(component.UserForm.controls.confirmNewPassword.hasError('passwordMismatch')).toBeFalse();
    });
  });

  describe('saving', () => {
    beforeEach(() => {
      create();
      answerProfile();
    });

    it('sends the form fields and EntityType as multipart, without a file or a password change', () => {
      const req = save();
      const body = req.request.body as FormData;
      expect(req.request.method).toBe('POST');
      expect(body.get('firstName')).toBe('Ali');
      expect(body.get('lastName')).toBe('Khan');
      expect(body.get('phoneNumber')).toBe('03001234567');
      expect(body.get('emailorPhoneNumber')).toBe('ali@example.com');
      expect(body.get('userId')).toBe('u1');
      expect(body.get('passwordChange')).toBe('false');
      expect(body.get('EntityType')).toBe('Profile');
      expect(body.has('File')).toBeFalse();
      expect(component.isLoading()).toBeTrue();
      req.flush({ success: true, message: 'Profile updated', data: null });
    });

    it('marks a password change when the new password differs from the old one', () => {
      component.UserForm.patchValue({ oldPassword: 'Old@1234', newPassword: 'New@1234', confirmNewPassword: 'New@1234' });
      const req = save();
      const body = req.request.body as FormData;
      expect(body.get('passwordChange')).toBe('true');
      expect(body.get('oldPassword')).toBe('Old@1234');
      expect(body.get('newPassword')).toBe('New@1234');
      req.flush({ success: true, message: 'ok', data: null });
    });

    it('does not mark a change when the new password equals the old one', () => {
      component.UserForm.patchValue({ oldPassword: 'Same@1234', newPassword: 'Same@1234', confirmNewPassword: 'Same@1234' });
      const req = save();
      expect((req.request.body as FormData).get('passwordChange')).toBe('false');
      req.flush({ success: true, message: 'ok', data: null });
    });

    it('shows the success message and stops the spinner', () => {
      save().flush({ success: true, message: 'Profile updated', data: null });
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Profile updated', icon: 'success' }));
      expect(component.isLoading()).toBeFalse();
    });

    it('shows the server error and stops the spinner', () => {
      save().flush({ success: false, message: 'Wrong old password', data: null });
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Wrong old password', icon: 'error' }));
      expect(component.isLoading()).toBeFalse();
    });

    it('shows a snack bar when the request fails', () => {
      const open = spyOn(TestBed.inject(MatSnackBar), 'open');
      save().flush('x', { status: 500, statusText: 'Server Error' });
      expect(open).toHaveBeenCalledWith('User Profile Can not be Updated  successfully', 'Retry', jasmine.any(Object));
      expect(component.isLoading()).toBeFalse();
    });

    it('the Save button saves', () => {
      const button = Array.from(host().querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Save') as HTMLButtonElement;
      button.click();
      expect(component.isLoading()).toBeTrue();
      http.expectOne(`${administrator}/UpdateUserProfile`).flush({ success: true, message: 'ok', data: null });
    });
  });

  describe('profile picture', () => {
    beforeEach(() => {
      create();
      answerProfile();
    });

    const pick = async (file: File) => {
      component.onFileSelected({ target: { files: [file] } } as unknown as Event);
      for (let i = 0; i < 50 && !component.profilePicture().startsWith('data:'); i++) {
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
    };

    it('previews the picked file and uploads it as File with the form', async () => {
      const file = new File(['pixels'], 'new.png', { type: 'image/png' });
      await pick(file);
      fixture.detectChanges();

      expect(component.profilePicture()).toMatch(/^data:image\/png;base64,/);
      expect((host().querySelector('img.rounded-circle') as HTMLImageElement).src).toMatch(/^data:image\/png/);
      expect(component.UserForm.controls.profilePicture.value).toBe(component.profilePicture());

      const req = save();
      expect((req.request.body as FormData).get('File')).toEqual(file);
      req.flush({ success: true, message: 'ok', data: null });
    });

    it('ignores a file dialog that picked nothing', () => {
      component.onFileSelected({ target: { files: [] } } as unknown as Event);
      expect(component.profilePicture()).toBe('/UploadedFiles/ali.png');
    });

    it('Reset puts the stored picture back and no file is uploaded', async () => {
      await pick(new File(['pixels'], 'new.png', { type: 'image/png' }));
      component.resetPicture();
      expect(component.profilePicture()).toBe('/UploadedFiles/ali.png');

      const req = save();
      expect((req.request.body as FormData).has('File')).toBeFalse();
      req.flush({ success: true, message: 'ok', data: null });
    });
  });
});



