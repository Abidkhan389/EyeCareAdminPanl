import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { RouterLink } from '@angular/router';
import { toDataURL } from 'qrcode';
import { finalize, first } from 'rxjs';

import { APIToken } from '../../../_common/constant';
import { AuthService } from '../../../auth/services/auth.service';
import { LoginData, LoginRequest } from '../../../auth/models/auth.models';
import { ApiResponse } from '../../../core/api/api-response';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { ALERT_TYPE } from '../../../shared/models/alert';
import { AlertService } from '../../../shared/services/alert.service';
import { LoadingService } from '../../../shared/services/loading.service';

type LoginStep = 'credentials' | 'setup' | 'code' | 'recovery-codes';

const LOGIN_FAILED = 'Login failed. Username or password maybe incorrect!';
const CODE_PATTERN = /^\d{6}$/;

/** The token that lets a browser skip the second step on later sign-ins (kept across sign-outs). */
const trustedDevice = {
  get: (): string | null => localStorage.getItem(APIToken.trustedDeviceTokenKey),
  set: (token: string): void => localStorage.setItem(APIToken.trustedDeviceTokenKey, token),
};

@Component({
  selector: 'app-side-login',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatCheckboxModule,
    RouterLink,
    LoadingComponent,
  ],
  templateUrl: './side-login.component.html',
})
export class AppSideLoginComponent {
  private readonly authService = inject(AuthService);
  private readonly loadingService = inject(LoadingService);
  private readonly alertService = inject(AlertService);

  protected readonly hide = signal(true);

  protected readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    rememberDevice: new FormControl(false, { nonNullable: true }),
  });

  // --- Two-Factor Authentication state ---
  protected readonly step = signal<LoginStep>('credentials');
  protected readonly useRecoveryCode = signal(false);
  protected readonly qrCodeDataUrl = signal<string | null>(null);
  protected readonly otpSecret = signal<string | null>(null);
  protected readonly recoveryCodes = signal<string[]>([]);
  private pendingCredentials: { email: string; password: string; rememberDevice: boolean } | null = null;
  private pendingLoginData: LoginData | null = null;

  protected readonly twoFactorForm = new FormGroup({
    code: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(CODE_PATTERN)] }),
  });

  get f() {
    return this.form.controls;
  }

  submit(e: Event): void {
    e.preventDefault();

    if (this.form.invalid) {
      return;
    }

    this.pendingCredentials = this.form.getRawValue();
    this.doLogin(null, null);
  }

  verifyTwoFactor(e: Event): void {
    e.preventDefault();

    if (this.twoFactorForm.invalid || !this.pendingCredentials) {
      return;
    }

    const code = this.twoFactorForm.getRawValue().code;
    this.doLogin(this.useRecoveryCode() ? null : code, this.useRecoveryCode() ? code : null);
  }

  private doLogin(twoFactorCode: string | null, twoFactorRecoveryCode: string | null): void {
    if (!this.pendingCredentials) {
      return;
    }

    this.loadingService.show();

    const model: LoginRequest = {
      email: this.pendingCredentials.email,
      password: this.pendingCredentials.password,
      twoFactorCode,
      twoFactorRecoveryCode,
      rememberDevice: this.pendingCredentials.rememberDevice,
      trustedDeviceToken: trustedDevice.get(),
    };

    this.authService
      .login(model)
      .pipe(
        first(),
        finalize(() => this.loadingService.hide()),
      )
      .subscribe({
        next: (response) => this.handleLoginResponse(response),
        error: () => this.alertService.alert(LOGIN_FAILED, ALERT_TYPE.ERROR),
      });
  }

  private handleLoginResponse(response: ApiResponse<LoginData | null>): void {
    if (!response.success) {
      this.alertService.alert(response.message ?? LOGIN_FAILED, ALERT_TYPE.ERROR);
      return;
    }

    const data = response.data;

    if (data?.requiresTwoFactor) {
      this.useRecoveryCode.set(false);
      this.twoFactorForm.reset();
      this.applyTwoFactorValidators();

      if (data.setupRequired) {
        this.otpSecret.set(data.secret ?? null);
        this.step.set('setup');
        this.generateQrCode(data.otpAuthUri ?? '');
      } else {
        this.step.set('code');
      }
      return;
    }

    if (!data) {
      this.alertService.alert(LOGIN_FAILED, ALERT_TYPE.ERROR);
      return;
    }

    if (data.recoveryCodes?.length) {
      // First time the authenticator is confirmed - show the one-time recovery
      // codes before finishing the login.
      this.recoveryCodes.set(data.recoveryCodes);
      this.pendingLoginData = data;
      this.step.set('recovery-codes');
      return;
    }

    this.completeLogin(data);
  }

  private generateQrCode(otpAuthUri: string): void {
    this.qrCodeDataUrl.set(null);
    toDataURL(otpAuthUri)
      .then((url) => this.qrCodeDataUrl.set(url))
      .catch(() => {
        this.alertService.alert('Unable to generate the QR code. Please use the manual key instead.', ALERT_TYPE.WARNING);
      });
  }

  continueAfterRecoveryCodes(): void {
    if (this.pendingLoginData) {
      this.completeLogin(this.pendingLoginData);
    }
  }

  private completeLogin(data: LoginData): void {
    if (data.trustedDeviceToken) {
      trustedDevice.set(data.trustedDeviceToken);
    }
    this.authService.startSession(data);
  }

  toggleRecoveryCode(): void {
    this.useRecoveryCode.update((useCode) => !useCode);
    this.twoFactorForm.reset();
    this.applyTwoFactorValidators();
  }

  private applyTwoFactorValidators(): void {
    const control = this.twoFactorForm.controls.code;
    if (this.useRecoveryCode()) {
      control.setValidators([Validators.required, Validators.minLength(5)]);
    } else {
      control.setValidators([Validators.required, Validators.pattern(CODE_PATTERN)]);
    }
    control.updateValueAndValidity();
  }

  backToCredentials(): void {
    this.step.set('credentials');
    this.pendingCredentials = null;
    this.qrCodeDataUrl.set(null);
    this.otpSecret.set(null);
    this.twoFactorForm.reset();
  }

  clickEvent(event: MouseEvent): void {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }

  loginWithGoogle(): void {
    this.authService.googleLogin();
  }
}
