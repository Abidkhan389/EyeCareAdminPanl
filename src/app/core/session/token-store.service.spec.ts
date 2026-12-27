import { TestBed } from '@angular/core/testing';

import { APIToken } from '../../_common/constant';
import { TokenStore } from './token-store.service';

describe('TokenStore', () => {
  let tokens: TokenStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    tokens = TestBed.inject(TokenStore);
  });
  afterEach(() => localStorage.clear());

  it('is empty before anyone signs in', () => {
    expect(tokens.accessToken()).toBe('');
    expect(tokens.refreshToken()).toBe('');
    expect(tokens.trustedDeviceToken()).toBeNull();
  });

  it('save() stores both tokens under the keys the interceptor and API use', () => {
    tokens.save({ token: 'a1', refreshToken: 'r1' });
    expect(localStorage.getItem(APIToken.accessTokenKey)).toBe('a1');
    expect(localStorage.getItem(APIToken.refreshTokenKey)).toBe('r1');
    expect(tokens.accessToken()).toBe('a1');
    expect(tokens.refreshToken()).toBe('r1');
  });

  it('keeps the stored refresh token when a refresh answer does not carry one', () => {
    tokens.save({ token: 'a1', refreshToken: 'r1' });
    tokens.save({ token: 'a2' });
    expect(tokens.accessToken()).toBe('a2');
    expect(tokens.refreshToken()).toBe('r1');
  });

  it('never stores the text "undefined" for a missing token', () => {
    tokens.save({});
    expect(localStorage.getItem(APIToken.accessTokenKey)).toBeNull();
    expect(localStorage.getItem(APIToken.refreshTokenKey)).toBeNull();
  });

  it('clear() removes the access and refresh tokens but keeps the trusted-device token', () => {
    tokens.save({ token: 'a1', refreshToken: 'r1' });
    tokens.saveTrustedDeviceToken('device');
    tokens.clear();
    expect(tokens.accessToken()).toBe('');
    expect(tokens.refreshToken()).toBe('');
    expect(tokens.trustedDeviceToken()).toBe('device');
  });
});
