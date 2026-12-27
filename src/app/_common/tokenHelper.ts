import { APIToken } from './constant';

/** What the login and refresh-token answers carry for the stored tokens. */
export interface TokenData {
  token?: string;
  refreshToken?: string;
  profilePicture?: string;
}

/** Reads and writes the access / refresh tokens in localStorage. */
export class TokenHelper {
  public static getAccessToken(): string {
    return localStorage.getItem(APIToken.accessTokenKey) ?? '';
  }

  public static getRefreshToken(): string {
    return localStorage.getItem(APIToken.refreshTokenKey) ?? '';
  }

  public static setAccessToken(token: string): void {
    localStorage.setItem(APIToken.accessTokenKey, token);
  }

  public static setRefreshToken(token: string): void {
    localStorage.setItem(APIToken.refreshTokenKey, token);
  }

  /** Stores the access token, and the refresh token and profile picture when the answer has them. */
  public static setToken(data: TokenData): void {
    if (data.token) {
      this.setAccessToken(data.token);
    }
    if (data.refreshToken) {
      this.setRefreshToken(data.refreshToken);
    }
    if (data.profilePicture !== undefined) {
      localStorage.setItem('profilePicture', data.profilePicture);
    }
  }

  public static removeAccessToken(): void {
    localStorage.removeItem(APIToken.accessTokenKey);
  }
}
