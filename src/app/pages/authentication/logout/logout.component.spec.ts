import { TestBed } from '@angular/core/testing';

import { AuthService } from '../../../auth/services/auth.service';
import { provideAppTesting } from '../../../../testing/app-testing';
import { LogoutComponent } from './logout.component';

describe('LogoutComponent', () => {
  it('signs the user out as soon as the page opens', () => {
    TestBed.configureTestingModule({ imports: [LogoutComponent], providers: [...provideAppTesting()] });
    const logout = spyOn(TestBed.inject(AuthService), 'logout');

    TestBed.createComponent(LogoutComponent).detectChanges();

    expect(logout).toHaveBeenCalledTimes(1);
  });
});
