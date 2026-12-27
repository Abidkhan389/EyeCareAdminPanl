import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { TablerIconComponent } from 'angular-tabler-icons';

import { SessionService } from '../../../core/session/session.service';
import { ROLES } from '../../../shared/models/ROLES';
import { Patterns } from '../../../shared/Validators/patterns';
import { Messages } from '../../../shared/Validators/validation-messages';
import { NoWhitespaceValidator } from '../../../shared/Validators/validators';
import { ProfileSettingService } from '../../Services/profile-setting.service';

const DEFAULT_PICTURE = '/assets/images/profile/user-1.jpg';

/** Sets `passwordMismatch` on the confirm field while it differs from the new password. */
function comparePasswords(group: AbstractControl): null {
  const passwordCtrl = group.get('newPassword');
  const confirmPasswordCtrl = group.get('confirmNewPassword');

  if (confirmPasswordCtrl?.errors == null || !confirmPasswordCtrl.errors['passwordMismatch']) {
    if (passwordCtrl?.value !== confirmPasswordCtrl?.value) {
      confirmPasswordCtrl?.setErrors({ passwordMismatch: true });
    } else {
      confirmPasswordCtrl?.setErrors(null);
    }
  }
  return null;
}

@Component({
  selector: 'app-profile-setting',
  templateUrl: './profile-setting.component.html',
  styleUrl: './profile-setting.component.scss',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatSlideToggleModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    TranslatePipe,
    TablerIconComponent,
  ],
})
export class ProfileSettingComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly profileSettingService = inject(ProfileSettingService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly route = inject(ActivatedRoute);
  private readonly session = inject(SessionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly validationMessages = Messages.validation_messages;

  readonly UserForm = this.fb.group(
    {
      userId: [''],
      firstName: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(100)]],
      lastName: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(100)]],
      profilePicture: [''],
      phoneNumber: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.Num), Validators.maxLength(15)]],
      emailorPhoneNumber: [
        '',
        [
          NoWhitespaceValidator,
          Validators.required,
          Validators.pattern(Patterns.emailOrPhoneRegex),
          Validators.maxLength(100),
        ],
      ],
      oldPassword: [
        '',
        [NoWhitespaceValidator, Validators.pattern(Patterns.passwordRegex), Validators.minLength(4), Validators.maxLength(20)],
      ],
      newPassword: [
        '',
        [NoWhitespaceValidator, Validators.pattern(Patterns.passwordRegex), Validators.minLength(4), Validators.maxLength(20)],
      ],
      confirmNewPassword: [
        '',
        [NoWhitespaceValidator, Validators.pattern(Patterns.passwordRegex), Validators.minLength(4), Validators.maxLength(20)],
      ],
      passwordChange: [false],
    },
    { validators: comparePasswords },
  );

  readonly isLoading = signal(true);
  readonly hidePassword = signal(true);
  readonly profilePicture = signal(DEFAULT_PICTURE);
  /** Index of the open tab (two-way bound to the tab group). */
  readonly selectedIndex = signal(0);

  /** The picture picked in the file dialog, or the stored picture path until a new one is picked. */
  private selectedFile: File | string | null = null;
  private oldPicture = DEFAULT_PICTURE;

  ngOnInit(): void {
    this.loadUserInfo();
    this.route.queryParams.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      switch (params['tab']) {
        case 'subscription':
          this.selectedIndex.set(1);
          break;
        case 'security':
          this.selectedIndex.set(3);
          break;
        case 'invoice':
          this.selectedIndex.set(4);
          break;
        default: // 'profile' and anything else
          this.selectedIndex.set(0);
          break;
      }
      this.isLoading.set(false);
    });
  }

  loadUserInfo(): void {
    const user = this.session.read();
    this.profileSettingService.GetUserProfileByEmailAndId({ emailOrPhoneNumber: user.userName, userId: user.id }).subscribe({
      next: (response) => {
        if (response.success) {
          this.UserForm.patchValue({ ...response.data, profilePicture: response.data.profilePicture ?? '' });
          this.UserForm.controls.emailorPhoneNumber.disable();
          const profileImage = this.UserForm.controls.profilePicture.value;
          this.selectedFile = profileImage;
          this.oldPicture = profileImage ? `/UploadedFiles/${profileImage}` : DEFAULT_PICTURE;
          this.profilePicture.set(this.oldPicture);
          this.isLoading.set(false);
        }
      },
      error: () => this.isLoading.set(false),
    });
  }

  onFormSubmit(): void {
    this.isLoading.set(true);
    const model = new FormData();
    const formValues = this.UserForm.getRawValue();
    (Object.keys(formValues) as (keyof typeof formValues)[]).forEach((key) => {
      model.append(key, String(formValues[key]));
    });

    // A new password counts as a change only when it differs from the old one.
    const { newPassword, oldPassword } = formValues;
    model.set('passwordChange', newPassword && oldPassword !== newPassword ? 'true' : 'false');

    model.append('EntityType', 'Profile');
    if (this.selectedFile instanceof File) {
      model.append('File', this.selectedFile);
    }

    this.profileSettingService.UpdateUserProfile(model).subscribe({
      next: () => this.isLoading.set(false),
      error: () => {
        this.showErrorMessage('User Profile Can not be Updated  successfully');
        this.isLoading.set(false);
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.selectedFile = file;

      // The form keeps the picture as a base64 data URL; the file itself is uploaded as `File`.
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result as string;
        this.UserForm.controls.profilePicture.setValue(base64String);
        this.profilePicture.set(base64String);
      };
      reader.readAsDataURL(file);
    }
  }

  resetPicture(): void {
    this.selectedFile = this.oldPicture;
    this.profilePicture.set(this.oldPicture);
  }

  showErrorMessage(failMessage: string): void {
    this.snackBar.open(failMessage, 'Retry', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: ['error-snackbar'],
    });
  }

  /** True for the Admin and SuperAdmin roles (the stored roles are 'Admin' / 'SuperAdmin', not upper-case). */
  isAdminOrSuperAdmin(): boolean {
    return this.session.hasAnyRole([ROLES.Admin, ROLES.SuperAdmin]);
  }
}


