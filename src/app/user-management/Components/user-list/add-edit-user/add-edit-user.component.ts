import { NgClass } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, FormControl, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslatePipe } from '@ngx-translate/core';
import { map } from 'rxjs';

import { IdoctorDto } from '../../../../_common/_interfaces/doctor/IdoctorDto';
import { LookUpService } from '../../../../_common/_services/look-up.service';
import { ResultMessages } from '../../../../_common/constant';
import { showErrorMessage } from '../../../../_common/messages';
import { SessionService } from '../../../../core/session/session.service';
import { ROLES } from '../../../../shared/models/ROLES';
import { Patterns } from '../../../../shared/Validators/patterns';
import { Messages } from '../../../../shared/Validators/validation-messages';
import { NoWhitespaceValidator } from '../../../../shared/Validators/validators';
import { AddEditUserRequest, RoleItem } from '../../../models/user.models';
import { UserManagementService } from '../../../Services/user-management.service';

/** What the user list passes to the dialog. */
export interface AddEditUserDialogData {
  /** Present when editing. */
  userId?: string;
}

interface RoleConfig {
  isDoctor?: boolean;
  isDoctorAssistant?: boolean;
  validators?: { controlName: 'fee' | 'doctorId'; validators: ValidatorFn[] }[];
}

@Component({
  selector: 'app-add-edit-user',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    TranslatePipe,
    NgClass,
  ],
  templateUrl: './add-edit-user.component.html',
  styleUrl: './add-edit-user.component.scss',
})
export class AddEditUserComponent implements OnInit {
  private readonly userManagementService = inject(UserManagementService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly dialogRef = inject<MatDialogRef<AddEditUserComponent, boolean>>(MatDialogRef);
  private readonly lookupService = inject(LookUpService);
  private readonly session = inject(SessionService);
  readonly data = inject<AddEditUserDialogData>(MAT_DIALOG_DATA);

  /** Role-based config: which extra field a role needs. */
  readonly roleConfig: Record<string, RoleConfig> = {
    [ROLES.Doctor]: {
      isDoctor: true,
      validators: [{ controlName: 'fee', validators: [Validators.required] }],
    },
    [ROLES.DoctorAssistant]: {
      isDoctorAssistant: true,
      validators: [{ controlName: 'doctorId', validators: [Validators.required] }],
    },
  };

  readonly validationMessages = Messages.validation_messages;

  readonly UserForm = this.fb.group({
    email: [
      '',
      [
        NoWhitespaceValidator,
        Validators.required,
        Validators.pattern(Patterns.emailOrPhoneRegex),
        Validators.maxLength(80),
      ],
    ],
    firstName: [
      '',
      [NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.maxLength(20)],
    ],
    lastName: [
      '',
      [NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.maxLength(20)],
    ],
    password: [
      '',
      [NoWhitespaceValidator, Validators.required, Validators.minLength(8), Validators.maxLength(20)],
    ],
    mobileNumber: [
      '',
      [
        NoWhitespaceValidator,
        Validators.required,
        Validators.pattern(Patterns.Num),
        Validators.minLength(11),
        Validators.maxLength(11),
      ],
    ],
    cnic: [
      '',
      [
        NoWhitespaceValidator,
        Validators.required,
        Validators.pattern(Patterns.CnicPattern),
        Validators.minLength(15),
        Validators.maxLength(15),
      ],
    ],
    city: [
      '',
      [NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.maxLength(20)],
    ],
    roleId: new FormControl<string | null>(null, Validators.required),
    doctorId: new FormControl<string | null>(null, Validators.required),
    fee: new FormControl<number | null>(null),
    twoFactorEnabled: [false],
  });

  /** True while the form must not be saved (a signal: loading a user changes it asynchronously). */
  readonly invalid = toSignal(this.UserForm.statusChanges.pipe(map((status) => status === 'INVALID')), {
    initialValue: true,
  });

  readonly isDoctor = signal(false);
  readonly isDoctorAssistant = signal(false);
  readonly RolesList = signal<RoleItem[]>([]);
  readonly doctorList = signal<IdoctorDto[]>([]);
  readonly hide = signal(true);
  readonly isSuperAdmin = this.session.read().roles.includes(ROLES.SuperAdmin);

  /** Number of requests in flight; the spinner shows while there is one. */
  private readonly pending = signal(0);
  readonly loading = computed(() => this.pending() > 0);

  readonly columnClass = computed(() =>
    this.isDoctor() || this.isDoctorAssistant()
      ? 'col-xl-4 col-lg-4 col-md-4 col-sm-4 col-12'
      : 'col-xl-6 col-lg-6 col-md-6 col-sm-6 col-12',
  );

  constructor() {
    this.lookupService.getAllDoctors().subscribe((doctors) => this.doctorList.set(doctors));
  }

  ngOnInit(): void {
    this.getAllRoles();
    if (this.data.userId) {
      this.GetUserById();
    }
  }

  getAllRoles(): void {
    this.begin();
    this.userManagementService.getAllRoles().subscribe({
      next: (result) => {
        if (result) {
          this.RolesList.set(result.data ?? []);
        }
        this.end();
      },
      error: () => {
        this.end();
        showErrorMessage(ResultMessages.serverError);
      },
    });
  }

  GetUserById(): void {
    this.begin();
    this.userManagementService.getUserById(this.data.userId as string).subscribe({
      next: (result) => {
        if (result.success) {
          const user = result.data;
          this.UserForm.patchValue({
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            mobileNumber: user.mobileNumber,
            city: user.city,
            roleId: user.roleId,
            doctorId: user.doctorId,
            fee: user.fee,
            twoFactorEnabled: user.twoFactorEnabled,
            cnic: this.formatCNICValue(user.cnic || ''),
          });
          this.isDoctor.set(user.roleName === ROLES.Doctor);
          this.isDoctorAssistant.set(user.roleName === ROLES.DoctorAssistant);
          this.updateValidators();
          // The password is only asked for when creating a user.
          const passwordControl = this.UserForm.controls.password;
          passwordControl.clearValidators();
          passwordControl.updateValueAndValidity();
          passwordControl.disable();
        }
        this.end();
      },
      error: () => {
        this.end();
        showErrorMessage(ResultMessages.serverError);
      },
    });
  }

  formatCNICValue(cnic: string): string {
    const digits = cnic.replace(/\D/g, '');
    if (digits.length >= 13) {
      return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
    }
    return digits; // Return unformatted if invalid length
  }

  updateValidators(): void {
    const feeControl = this.UserForm.controls.fee;
    if (this.isDoctor()) {
      feeControl.setValidators([Validators.required]);
    } else {
      feeControl.clearValidators();
      feeControl.setValue(null);
    }
    feeControl.updateValueAndValidity();

    const doctorControl = this.UserForm.controls.doctorId;
    if (this.isDoctorAssistant()) {
      doctorControl.setValidators([Validators.required]);
    } else {
      doctorControl.clearValidators();
      doctorControl.setValue(null);
    }
    doctorControl.updateValueAndValidity();
  }

  AddEdit(): void {
    this.begin();
    const raw = this.UserForm.getRawValue();
    const fee = raw.fee as number | string | null;
    const model: AddEditUserRequest = { ...raw, fee: fee === '' ? null : (fee as number | null) };
    if (this.data.userId) {
      model.id = this.data.userId;
    }
    this.userManagementService.addEditUser(model).subscribe({
      next: (response) => {
        if (response.success) {
          this.dialogRef.close(true);
        } else {
          this.end();
        }
      },
      error: () => this.end(),
    });
  }

  formatCNIC(event: Event): void {
    let value = (event.target as HTMLInputElement).value.replace(/\D/g, ''); // Remove non-numeric characters
    if (value.length > 5) value = value.slice(0, 5) + '-' + value.slice(5);
    if (value.length > 13) value = value.slice(0, 13) + '-' + value.slice(13);
    this.UserForm.controls.cnic.setValue(value, { emitEvent: false });
  }

  clickEvent(event: MouseEvent): void {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }

  /** Closes the dialog without saving. */
  closeClick(): void {
    this.dialogRef.close();
  }

  onRoleChange(): void {
    const selectedRoleId = this.UserForm.controls.roleId.value;
    const selectedRole = this.RolesList().find((role) => role.id === selectedRoleId);

    this.isDoctor.set(false);
    this.isDoctorAssistant.set(false);

    if (!selectedRole) return;

    const config = this.roleConfig[selectedRole.name];

    if (config?.isDoctor) this.isDoctor.set(true);
    if (config?.isDoctorAssistant) this.isDoctorAssistant.set(true);

    // Reset the role-specific controls first, then apply the validators of the chosen role.
    [this.UserForm.controls.fee, this.UserForm.controls.doctorId].forEach((control) => {
      control.clearValidators();
      control.setValue(null);
      control.updateValueAndValidity();
    });

    config?.validators?.forEach((rule) => {
      const control = this.UserForm.controls[rule.controlName];
      control.setValidators(rule.validators);
      control.updateValueAndValidity();
    });
  }

  private begin(): void {
    this.pending.update((count) => count + 1);
  }

  private end(): void {
    this.pending.update((count) => Math.max(0, count - 1));
  }
}
