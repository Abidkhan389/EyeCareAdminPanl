import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from '../../../../testing/app-testing';
import { environment } from '../../../../environments/environment';
import { UserDetail } from '../../models/user.models';
import { ViewUserComponent } from './view-user.component';

const byId = (r: { url: string }) => r.url === environment.baseUrl + 'Account/GetUserById';

const detail = (over: Partial<UserDetail> = {}): UserDetail => ({
  userId: 'u1',
  email: 'ali@example.com',
  firstName: 'Ali',
  lastName: 'Khan',
  mobileNumber: '03001234567',
  cnic: '35201-1234567-1',
  city: 'Lahore',
  status: 1,
  roleId: 'r1',
  roleName: 'Admin',
  fee: null,
  doctorId: null,
  twoFactorEnabled: false,
  ...over,
});

describe('ViewUserComponent', () => {
  let params: BehaviorSubject<Record<string, string>>;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  const create = () => {
    params = new BehaviorSubject<Record<string, string>>({ id: 'u1' });
    TestBed.configureTestingModule({
      imports: [ViewUserComponent],
      providers: [...provideAppTesting(), { provide: ActivatedRoute, useValue: { params } }],
    });
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    const fixture = TestBed.createComponent(ViewUserComponent);
    fixture.detectChanges();
    return fixture;
  };
  const answer = (data: UserDetail) => http.expectOne(byId).flush({ success: true, message: '', data });

  afterEach(() => http.verify());

  it('should create and request the user named in the route', () => {
    const fixture = create();
    const req = http.expectOne(byId);
    expect(req.request.params.get('userId')).toBe('u1');
    expect(fixture.nativeElement.querySelector('mat-spinner')).not.toBeNull();
    req.flush({ success: true, message: '', data: detail() });
  });

  it('shows the loaded user, an active status toggle and no fee for a non-doctor', () => {
    const fixture = create();
    answer(detail());
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    ['Ali', 'Khan', '03001234567', 'Lahore', '35201-1234567-1', 'ali@example.com', 'Admin'].forEach((v) => expect(text).toContain(v));
    expect(fixture.nativeElement.querySelector('mat-slide-toggle')).not.toBeNull();
    expect(text).not.toContain('Doctor Fee');
    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeNull();
  });

  it('shows the doctor fee for a doctor', () => {
    const fixture = create();
    answer(detail({ roleName: 'Doctor', fee: 1500 }));
    fixture.detectChanges();
    expect(fixture.componentInstance.isDoctor()).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('Doctor Fee');
    expect(fixture.nativeElement.textContent).toContain('1500');
  });

  it('shows N/A for an inactive user instead of the toggle', () => {
    const fixture = create();
    answer(detail({ status: 0, city: '' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('mat-slide-toggle')).toBeNull();
    expect((fixture.nativeElement.textContent as string).match(/N\/A/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it('shows the error popup when the user is not found', () => {
    const fixture = create();
    http.expectOne(byId).flush({ success: false, message: 'User not found', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'User not found', icon: 'error' }));
    expect(fixture.componentInstance.loading()).toBeFalse();
    expect(fixture.componentInstance.userForView()).toBeNull();
  });

  it('shows "Internal Server Error" when the request fails', () => {
    const fixture = create();
    http.expectOne(byId).flush('x', { status: 500, statusText: 'Server Error' });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Internal Server Error' }));
    expect(fixture.componentInstance.loading()).toBeFalse();
  });

  it('reloads when the route id changes and drops the doctor fee for a non-doctor', () => {
    const fixture = create();
    answer(detail({ roleName: 'Doctor', fee: 1500 }));
    params.next({ id: 'u2' });
    const req = http.expectOne(byId);
    expect(req.request.params.get('userId')).toBe('u2');
    req.flush({ success: true, message: '', data: detail({ userId: 'u2', firstName: 'Sara', roleName: 'Admin' }) });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Sara');
    expect(fixture.componentInstance.isDoctor()).toBeFalse();
  });
});
