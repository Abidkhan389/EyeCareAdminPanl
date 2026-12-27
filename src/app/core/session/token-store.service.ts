import { Injectable } from '@angular/core';

import { APIToken } from '../../_common/constant';

/** What the login and refresh-token answers carry for the stored tokens. */
export interface TokenData {
  token?: string;
  refreshToken?: string;
}

/**
 * The one place that reads and writes the API tokens in localStorage: the access token, the
 * refresh token, and the trusted-device token ("remember this device", kept across sign-outs).
 * The signed-in user's details live in SessionService.
 */
@Injectable({ providedIn: 'root' })
export class TokenStore {
  accessToken(): string {
    return localStorage.getItem(APIToken.accessTokenKey) ?? '';
  }

  refreshToken(): string {
    return localStorage.getItem(APIToken.refreshTokenKey) ?? '';
  }

  trustedDeviceToken(): string | null {
    return localStorage.getItem(APIToken.trustedDeviceTokenKey);
  }

  /** Stores the access token, and the refresh token when the answer carries one. */
  save(data: TokenData): void {
    if (data.token) {
      localStorage.setItem(APIToken.accessTokenKey, data.token);
    }
    if (data.refreshToken) {
      localStorage.setItem(APIToken.refreshTokenKey, data.refreshToken);
    }
  }

  saveTrustedDeviceToken(token: string): void {
    localStorage.setItem(APIToken.trustedDeviceTokenKey, token);
  }

  /** Signs the tokens out; the trusted-device token stays. */
  clear(): void {
    localStorage.removeItem(APIToken.accessTokenKey);
    localStorage.removeItem(APIToken.refreshTokenKey);
  }
}
