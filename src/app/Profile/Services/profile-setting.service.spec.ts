import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from 'src/testing/app-testing';
import { environment } from '../../../environments/environment';
import { ProfileSettingService } from './profile-setting.service';

const administrator = environment.baseUrl + 'Administrator';

describe('ProfileSettingService', () => {
  let service: ProfileSettingService;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(ProfileSettingService);
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
  });
  afterEach(() => http.verify());

  it('GetUserProfileByEmailAndId posts email and id and returns the profile', () => {
    let firstName: string | undefined;
    service
      .GetUserProfileByEmailAndId({ emailOrPhoneNumber: 'a@b.com', userId: 'u1' })
      .subscribe((r) => (firstName = r.data.firstName));

    const req = http.expectOne(`${administrator}/GetUserProfileByEmailAndId`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ emailOrPhoneNumber: 'a@b.com', userId: 'u1' });
    req.flush({ success: true, message: '', data: { firstName: 'Ali' } });

    expect(firstName).toBe('Ali');
    expect(fire).not.toHaveBeenCalled();
  });

  it('UpdateUserProfile posts the multipart form and shows the success message', () => {
    const form = new FormData();
    form.append('firstName', 'Ali');
    service.UpdateUserProfile(form).subscribe();

    const req = http.expectOne(`${administrator}/UpdateUserProfile`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe(form);
    req.flush({ success: true, message: 'Profile updated', data: null });

    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Profile updated', icon: 'success' }));
  });

  it('UpdateUserProfile shows an error popup on a failure answer', () => {
    let success: boolean | undefined;
    service.UpdateUserProfile(new FormData()).subscribe((r) => (success = r.success));
    http.expectOne(`${administrator}/UpdateUserProfile`).flush({ success: false, message: 'Wrong old password', data: null });

    expect(success).toBeFalse();
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Wrong old password', icon: 'error' }));
  });
});
