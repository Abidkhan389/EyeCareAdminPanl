import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../auth/services/auth.service';
import { confirmEmailOrPhoneNumber } from '../../../shared/customValidators/confirmEmailOrPhone';
import { confirmPasswordValidator } from '../../../shared/customValidators/confirmPasswordValidator';
import { passwordValidator } from '../../../shared/customValidators/passwordValidator';
import { ALERT_TYPE } from '../../../shared/models/alert';
import { AlertService } from '../../../shared/services/alert.service';

/** What the register form sends: the e-mail or phone number as `uname`, and both password fields. */
export interface RegisterRequest {
  uname: string;
  cpassword: string;
  password: string;
}

@Component({
  selector: 'app-side-register',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatIconModule, MatButtonModule, RouterLink],
  templateUrl: './side-register.component.html',
})
export class AppSideRegisterComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly alertService = inject(AlertService);

  protected readonly hide = signal(true);

  protected readonly form = new FormGroup({
    uname: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6), confirmEmailOrPhoneNumber()],
    }),
    cpassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, confirmPasswordValidator('password')],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, passwordValidator(), Validators.minLength(8)],
    }),
  });

  get f() {
    return this.form.controls;
  }

  submit(): void {
    if (!this.form.valid) {
      return;
    }
    const model: RegisterRequest = this.form.getRawValue();
    this.authService.registerUser(model).subscribe((response) => {
      if (response.success) {
        this.router.navigate(['authentication/registersuccess']);
      } else {
        this.alertService.alert('Fialed to register. Please contact admin if issue persists!', ALERT_TYPE.ERROR);
      }
    });
  }

  clickEvent(event: MouseEvent): void {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }
}
