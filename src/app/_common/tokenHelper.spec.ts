import { APIToken } from './constant';
import { TokenHelper } from './tokenHelper';

describe('TokenHelper', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('reads empty strings when nothing is stored', () => {
    expect(TokenHelper.getAccessToken()).toBe('');
    expect(TokenHelper.getRefreshToken()).toBe('');
  });

  it('setToken() stores the access token, refresh token and profile picture', () => {
    TokenHelper.setToken({ token: 'a1', refreshToken: 'r1', profilePicture: 'me.png' });
    expect(localStorage.getItem(APIToken.accessTokenKey)).toBe('a1');
    expect(localStorage.getItem(APIToken.refreshTokenKey)).toBe('r1');
    expect(localStorage.getItem('profilePicture')).toBe('me.png');
    expect(TokenHelper.getAccessToken()).toBe('a1');
    expect(TokenHelper.getRefreshToken()).toBe('r1');
  });

  it('setToken() keeps the stored refresh token and picture when the answer carries none (token refresh)', () => {
    TokenHelper.setToken({ token: 'a1', refreshToken: 'r1', profilePicture: 'me.png' });
    TokenHelper.setToken({ token: 'a2' });
    expect(TokenHelper.getAccessToken()).toBe('a2');
    expect(TokenHelper.getRefreshToken()).toBe('r1');
    expect(localStorage.getItem('profilePicture')).toBe('me.png');
  });

  it('removeAccessToken() removes only the access token', () => {
    TokenHelper.setToken({ token: 'a1', refreshToken: 'r1' });
    TokenHelper.removeAccessToken();
    expect(TokenHelper.getAccessToken()).toBe('');
    expect(TokenHelper.getRefreshToken()).toBe('r1');
  });
});
