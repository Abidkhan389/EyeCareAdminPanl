import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { LoginData } from '../../../auth/models/auth.models';
import { AuthService } from '../../../auth/services/auth.service';
import { provideAppTesting } from '../../../../testing/app-testing';
import { GoogleCallbackComponent } from './google-callback.component';

describe('GoogleCallbackComponent', () => {
  let auth: AuthService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [GoogleCallbackComponent], providers: [...provideAppTesting()] });
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  it('starts the session with the data Google sign-in returned', () => {
    const data: LoginData = { token: 't', roles: ['Admin'], id: '1', email: 'a@b.co' };
    spyOn(auth, 'processGoogleLogin').and.returnValue(of({ success: true, message: '', data }));
    const startSession = spyOn(auth, 'startSession');

    TestBed.createComponent(GoogleCallbackComponent).detectChanges();

    expect(startSession).toHaveBeenCalledWith(data);
  });

  it('goes back to the login page when Google sign-in fails', () => {
    spyOn(auth, 'processGoogleLogin').and.returnValue(throwError(() => 'No valid Google token'));
    const startSession = spyOn(auth, 'startSession');
    const navigate = spyOn(router, 'navigate');

    TestBed.createComponent(GoogleCallbackComponent).detectChanges();

    expect(startSession).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/authentication/login']);
  });
});
