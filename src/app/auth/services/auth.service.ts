import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { OAuthService } from 'angular-oauth2-oidc';
import { Observable, catchError, from, switchMap, throwError } from 'rxjs';

import { TokenHelper } from '../../_common/tokenHelper';
import { APIPaths, APIToken } from '../../_common/constant';
import { ApiClient } from '../../core/api/api-client';
import { ApiResponse } from '../../core/api/api-response';
import { SessionService } from '../../core/session/session.service';
import { AlertService } from '../../shared/services/alert.service';
import { environment } from '../../../environments/environment';
import { googleAuthConfig } from '../configration/googleAuthConfig';
import { LoginData, LoginRequest, RefreshTokenData } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiClient);
  private readonly router = inject(Router);
  private readonly oAuth = inject(OAuthService);
  private readonly alertService = inject(AlertService);
  private readonly session = inject(SessionService);

  constructor() {
    this.oAuth.configure(googleAuthConfig);
  }

  login(model: LoginRequest): Observable<ApiResponse<LoginData | null>> {
    return this.http
      .post<ApiResponse<LoginData | null>>(`${environment.baseUrl}Account/Login`, model)
      .pipe(catchError((error: HttpErrorResponse) => this.alertService.catchError(error)));
  }

  registerUser(model: unknown): Observable<ApiResponse<unknown>> {
    return this.http
      .post<ApiResponse<unknown>>(`${environment.baseUrl}Administrator/UserRegister`, model)
      .pipe(catchError((error: HttpErrorResponse) => this.alertService.catchError(error)));
  }

  /** Stores the tokens and the user's details, then opens the app's home page. */
  startSession(data: LoginData): void {
    TokenHelper.setToken(data);
    this.session.save(data);
    this.router.navigate(['']);
  }

  logout(): void {
    localStorage.removeItem(APIToken.accessTokenKey);
    localStorage.removeItem(APIToken.refreshTokenKey);
    TokenHelper.removeAccessToken();
    this.session.clear();
    // Redirects through Google's end-session endpoint so the Google account is signed out too.
    this.oAuth.logoutUrl = 'https://accounts.google.com/logout';
    this.oAuth.logOut(true);
    this.router.navigate(['authentication/login']);
  }

  refreshToken(): Observable<ApiResponse<RefreshTokenData>> {
    return this.api.post<RefreshTokenData>(APIPaths.refreshToken, {
      refreshToken: localStorage.getItem(APIToken.refreshTokenKey),
    });
  }

  saveTokens(token: string, refreshToken?: string): void {
    localStorage.setItem(APIToken.accessTokenKey, token);
    localStorage.setItem(APIToken.refreshTokenKey, refreshToken ?? '');
  }

  /** Opens Google's sign-in screen. */
  googleLogin(): void {
    this.oAuth.loadDiscoveryDocument();
    this.oAuth.initLoginFlow();
  }

  /** Finishes the Google redirect: exchanges Google's id token for this app's own tokens. */
  processGoogleLogin(): Observable<ApiResponse<LoginData>> {
    return from(this.oAuth.loadDiscoveryDocumentAndTryLogin()).pipe(
      switchMap(() => {
        if (!this.oAuth.hasValidIdToken()) {
          return throwError(() => 'No valid Google token');
        }
        return this.api.post<LoginData>(APIPaths.googleLogin, { idToken: this.oAuth.getIdToken() });
      }),
    );
  }
}
