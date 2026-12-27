import { Injectable, computed, signal } from '@angular/core';

/** The signed-in user as the app needs it. Empty strings / arrays mean "nobody is signed in". */
export interface SessionUser {
  id: string;
  /** The sign-in email (the key the API calls `email`). */
  userName: string;
  roles: string[];
  firstName: string;
  lastName: string;
  fullName: string;
  profilePicture: string;
}

/** The login / Google-login response fields the session keeps. */
export interface SessionData {
  roles: string[];
  email?: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
}

const KEYS = ['id', 'email', 'roles', 'firstName', 'lastName', 'profilePicture', 'FullName'] as const;

/**
 * The one place that reads and writes the signed-in user's details in localStorage.
 * (Access/refresh tokens stay with TokenHelper / AuthService.)
 *
 * - `user` is a signal for templates and components.
 * - `read()` re-reads storage, so route guards see a sign-out done in another tab.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly state = signal<SessionUser>(this.read());

  readonly user = this.state.asReadonly();
  readonly isSignedIn = computed(() => !!this.state().id && !!this.state().userName);

  /** The current user straight from storage. */
  read(): SessionUser {
    const get = (key: string) => localStorage.getItem(key) ?? '';
    const firstName = get('firstName');
    const lastName = get('lastName');
    return {
      id: get('id'),
      userName: get('email'),
      roles: get('roles') ? get('roles').split(',') : [],
      firstName,
      lastName,
      fullName: get('FullName') || `${firstName} ${lastName}`.trim(),
      profilePicture: get('profilePicture'),
    };
  }

  /** True when storage holds a signed-in user (id and email present). */
  hasSession(): boolean {
    const { id, userName } = this.read();
    return !!id && !!userName;
  }

  /** True when the signed-in user has at least one of the given roles. */
  hasAnyRole(allowed: readonly string[]): boolean {
    const roles = this.read().roles;
    return allowed.some((role) => roles.includes(role));
  }

  save(data: SessionData): void {
    const firstName = data.firstName ?? '';
    const lastName = data.lastName ?? '';
    localStorage.setItem('firstName', firstName);
    localStorage.setItem('lastName', lastName);
    localStorage.setItem('id', data.id ?? '');
    localStorage.setItem('profilePicture', data.profilePicture ?? '');
    localStorage.setItem('roles', data.roles.toString());
    localStorage.setItem('email', data.email ?? '');
    localStorage.setItem('FullName', `${firstName} ${lastName}`.trim());
    this.state.set(this.read());
  }

  updateProfilePicture(url: string): void {
    localStorage.setItem('profilePicture', url);
    this.state.set(this.read());
  }

  clear(): void {
    KEYS.forEach((key) => localStorage.removeItem(key));
    this.state.set(this.read());
  }
}
