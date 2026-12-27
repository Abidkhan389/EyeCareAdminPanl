import { SessionData } from '../../core/session/session.service';

export interface LoginRequest {
  email: string;
  password: string;
  twoFactorCode?: string | null;
  twoFactorRecoveryCode?: string | null;
  rememberDevice?: boolean;
  trustedDeviceToken?: string | null;
}

/**
 * `data` of the login and Google-login responses. A first call may answer with
 * `requiresTwoFactor` (and the authenticator-setup fields) instead of tokens.
 */
export interface LoginData extends SessionData {
  token?: string;
  refreshToken?: string;
  trustedDeviceToken?: string;
  requiresTwoFactor?: boolean;
  setupRequired?: boolean;
  secret?: string;
  otpAuthUri?: string;
  recoveryCodes?: string[];
}

export interface RefreshTokenData {
  token: string;
  refreshToken?: string;
  profilePicture?: string;
}
