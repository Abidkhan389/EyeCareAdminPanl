import { TestBed } from '@angular/core/testing';

import { SessionService } from './session.service';

describe('SessionService', () => {
  let session: SessionService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    session = TestBed.inject(SessionService);
  });
  afterEach(() => localStorage.clear());

  it('starts empty when nobody is signed in', () => {
    expect(session.read()).toEqual({
      id: '', userName: '', roles: [], firstName: '', lastName: '', fullName: '', profilePicture: '',
    });
    expect(session.hasSession()).toBeFalse();
    expect(session.isSignedIn()).toBeFalse();
  });

  it('save() stores the user under the keys the rest of the app reads and updates the signal', () => {
    session.save({ roles: ['Admin', 'Doctor'], email: 'a@b.co', id: '7', firstName: 'Ada', lastName: 'Khan', profilePicture: 'p.png' });

    expect(localStorage.getItem('id')).toBe('7');
    expect(localStorage.getItem('email')).toBe('a@b.co');
    expect(localStorage.getItem('roles')).toBe('Admin,Doctor');
    expect(localStorage.getItem('FullName')).toBe('Ada Khan');
    expect(session.user()).toEqual({
      id: '7', userName: 'a@b.co', roles: ['Admin', 'Doctor'], firstName: 'Ada', lastName: 'Khan', fullName: 'Ada Khan', profilePicture: 'p.png',
    });
    expect(session.isSignedIn()).toBeTrue();
  });

  it('needs both id and email to count as signed in', () => {
    localStorage.setItem('id', '7');
    expect(session.hasSession()).toBeFalse();
    localStorage.setItem('email', 'a@b.co');
    expect(session.hasSession()).toBeTrue();
  });

  it('hasAnyRole() is true only when the user has one of the given roles', () => {
    session.save({ roles: ['Doctor'], email: 'a@b.co', id: '7' });
    expect(session.hasAnyRole(['Admin', 'Doctor'])).toBeTrue();
    expect(session.hasAnyRole(['Admin'])).toBeFalse();
    expect(session.hasAnyRole([])).toBeFalse();
  });

  it('read() sees a change made outside the service (e.g. a sign-out in another tab)', () => {
    session.save({ roles: ['Admin'], email: 'a@b.co', id: '7' });
    localStorage.removeItem('id');
    expect(session.hasSession()).toBeFalse();
  });

  it('clear() removes every key, including id and FullName, and resets the signal', () => {
    session.save({ roles: ['Admin'], email: 'a@b.co', id: '7', firstName: 'A', lastName: 'B', profilePicture: 'p' });
    session.clear();

    for (const key of ['id', 'email', 'roles', 'firstName', 'lastName', 'profilePicture', 'FullName']) {
      expect(localStorage.getItem(key)).withContext(key).toBeNull();
    }
    expect(session.user().id).toBe('');
    expect(session.isSignedIn()).toBeFalse();
  });

  it('updateProfilePicture() changes only the picture', () => {
    session.save({ roles: ['Admin'], email: 'a@b.co', id: '7', profilePicture: 'old' });
    session.updateProfilePicture('new');
    expect(session.user().profilePicture).toBe('new');
    expect(session.user().id).toBe('7');
  });
});
