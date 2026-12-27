import { NgClass } from '@angular/common';
import { Component, Inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialog, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ResultMessages } from 'src/app/_common/constant';
import { DropDownUtils } from 'src/app/_common/DropDownUtils';
import { showErrorMessage, showSuccessMessage } from 'src/app/_common/messages';
import { ROLES } from 'src/app/shared/models/ROLES';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { Messages } from 'src/app/shared/Validators/validation-messages';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';
import { UserManagementService } from 'src/app/user-management/Services/user-management.service';
import { LookUpService } from 'src/app/_common/_services/look-up.service';
import { IdoctorDto } from 'src/app/_common/_interfaces/doctor/IdoctorDto';
import { R } from '@angular/cdk/keycodes';
import { AuthService } from 'src/app/auth/services/auth.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@ngx-translate/core';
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
        NgClass
    ],
    templateUrl: './add-edit-user.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './add-edit-user.component.scss'
})
export class AddEditUserComponent extends DropDownUtils {
  // Role-based config
  roleConfig: Record<string, { 
    isDoctor?: boolean; 
    isDoctorAssistant?: boolean; 
    validators?: { controlName: string; validators: any[] }[] 
  }> = {
    [ROLES.Doctor]: {
      isDoctor: true,
      validators: [
        { controlName: 'fee', validators: [Validators.required] }
      ]
    },
    [ROLES.DoctorAssistant]: {
      isDoctorAssistant: true,
      validators: [
        { controlName: 'doctorId', validators: [Validators.required] }
      ]
    }
    // Add more roles here if needed
  };
  isDoctor = false;
  isDoctorAssistant = false;
  UserForm: FormGroup;
  loading: any;
  validationMessages = Messages.validation_messages;
  userList: any;
  RolesList: any;
  doctorList: IdoctorDto[] = [];
  hide = signal(true);
  minDate: Date = new Date(); // Today's date
  maxDate: Date = new Date(new Date().setFullYear(new Date().getFullYear() + 4));
  isSuperAdmin = false;
  constructor(private userManagementService: UserManagementService, private fb: FormBuilder, protected router: Router, private dialogref: MatDialogRef<AddEditUserComponent>,
    private dilog: MatDialog, @Inject(MAT_DIALOG_DATA) public data: any, protected lookupService: LookUpService, private authService: AuthService) {
    super(lookupService);
    this.getAllDoctorDDL().subscribe(data => (this.doctorList = data));
    this.isSuperAdmin = this.authService.getCurrentUser().roles.includes(ROLES.SuperAdmin);
  }
  ngOnInit(): void {
    this.getAllRoles();
    this.validateform();
    if (this.data.userId) {
      this.GetUserById()
    }
  }
  validateform() {
    this.UserForm = this.fb.group({
      email: ['', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.emailOrPhoneRegex), Validators.maxLength(80)])],
      firstName: ['', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.maxLength(20)])],
      lastName: ['', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.maxLength(20)])],
      password: ['', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.minLength(8), Validators.maxLength(20)])],
      mobileNumber: ['', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.Num), Validators.minLength(11), Validators.maxLength(11)])],
      cnic: ['', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.CnicPattern), Validators.minLength(15), Validators.maxLength(15)])],
      city: ['', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.maxLength(20)])],
      roleId: [null, Validators.required],
      doctorId: [null, Validators.required],
      fee: [null],
      twoFactorEnabled: [false]
    });
  }

  //Getting Roles
  getAllRoles() {
    this.loading = true;
    this.userManagementService.getAllRoles().pipe(
      finalize(() => {
        this.loading = false;
      }))
      .subscribe(result => {
        if (result) {
          this.RolesList = result.data;
        }
      },
        error => {
          showErrorMessage(ResultMessages.serverError);
        });
  }
  GetUserById() {
    this.loading = true;

    const model = { id: this.data.userId }; // ✅ Directly create object

    this.userManagementService.getUserById(model)
      .pipe(finalize(() => (this.loading = false))) // ✅ Ensure loading is reset
      .subscribe({
        next: (result: any) => { // ✅ Explicitly define type (Consider using an interface)
          if (result.success) {
            // ✅ Moved inside `if` block

            const formattedCNIC = this.formatCNICValue(result.data.cnic || '');
            this.UserForm.patchValue({ ...result.data, cnic: formattedCNIC });

            //this.checkFormValidity(this.UserForm);
            this.isDoctor = result.data.roleName === ROLES.Doctor;
            this.isDoctorAssistant = result.data.roleName === ROLES.DoctorAssistant;
            this.updateValidators();
            // ✅ Remove password validation & disable field
            const passwordControl = this.UserForm.get('password');
            passwordControl?.clearValidators();
            passwordControl?.updateValueAndValidity();
            passwordControl?.disable();
          } else {
            showErrorMessage(result.message);
          }
        },
        error: (error: any) => { // ✅ Explicitly define type
          console.error("Error fetching user:", error);
          showErrorMessage(ResultMessages.serverError);
        }
      });
  }
  formatCNICValue(cnic: string): string {
    const digits = cnic.replace(/\D/g, '');
    if (digits.length >= 13) {
      return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
    }
    return digits; // Return unformatted if invalid length
  }
  // checkFormValidity(form: FormGroup): void {
  //   Object.keys(form.controls).forEach((field) => {
  //     const control = form.get(field);
  //     if (control && control.invalid) {
  //       console.log(`❌ Field: ${field}`, control.errors);
  //     }
  //   });

  //   console.log('✅ Form Valid Status:', form.valid);
  // }
  updateValidators() {
  // Doctor Fee validator
  const feeControl = this.UserForm.get('fee');
  if (this.isDoctor) {
    feeControl?.setValidators([Validators.required]);
  } else {
    feeControl?.clearValidators();
    feeControl?.setValue(null); // clear value if not doctor
  }
  feeControl?.updateValueAndValidity();

  // DoctorAssistant validator
  const doctorControl = this.UserForm.get('doctorId');
  if (this.isDoctorAssistant) {
    doctorControl?.setValidators([Validators.required]);
  } else {
    doctorControl?.clearValidators();
    doctorControl?.setValue(null); // clear value if not assistant
  }
  doctorControl?.updateValueAndValidity();
}
  AddEdit() {

    this.loading = true;
    let model = Object.assign({}, this.UserForm.getRawValue());
    if (model.fee == "")
      model.fee = null;
    if (this.data.userId)
      model.id = this.data.userId
    this.userManagementService.addEditUser(model).subscribe((data: any) => {
      if (data.success) {
        showSuccessMessage(data.message);
        this.dialogref.close(true);
      }
      else {
        showErrorMessage(data.message);
        this.loading = false;
      }
    });
  }
  formatCNIC(event: any) {
    let value = event.target.value.replace(/\D/g, ''); // Remove non-numeric characters
    if (value.length > 5) value = value.slice(0, 5) + '-' + value.slice(5);
    if (value.length > 13) value = value.slice(0, 13) + '-' + value.slice(13);
    this.UserForm.controls['cnic'].setValue(value, { emitEvent: false });
  }
  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }
  //Its Close The DialogRef Modal
  closeClick() {
    this.dialogref.close();
  }
  onRoleChange(): void {
    const selectedRoleId = this.UserForm.get('roleId')?.value;
    const selectedRole = this.RolesList.find((r: { id: any; }) => r.id === selectedRoleId);

    // Reset flags
    this.isDoctor = false;
    this.isDoctorAssistant = false;

    if (!selectedRole) return; // Safety check

    const config = this.roleConfig[selectedRole.name];

    // Set flags dynamically
    if (config?.isDoctor) this.isDoctor = true;
    if (config?.isDoctorAssistant) this.isDoctorAssistant = true;

    // Reset all relevant controls first
    ['fee', 'doctorId'].forEach(controlName => {
      const control = this.UserForm.get(controlName);
      control?.clearValidators();
      control?.setValue(null);
      control?.updateValueAndValidity();
    });

    // Apply validators from config
    config?.validators?.forEach(v => {
      const control = this.UserForm.get(v.controlName);
      if (control) {
        control.setValidators(v.validators);
        control.updateValueAndValidity();
      }
    });
  }
  get columnClass(): string {
  return this.isDoctor || this.isDoctorAssistant
    ? 'col-xl-4 col-lg-4 col-md-4 col-sm-4 col-12'
    : 'col-xl-6 col-lg-6 col-md-6 col-sm-6 col-12';
}
  // onRoleChange(): void {
  //   const selectedRoleId = this.UserForm.get('roleId')?.value;
  //   const selectedRole = this.RolesList.find((r: any) => r.id === selectedRoleId);
  //   // Reset Flags
  //   this.isDoctor = false;
  //   this.isDoctorAssistant = false;
  //   if (!selectedRole) return; // Safety check
  //   // set flags based on role name
  //   switch (selectedRole.name) {
  //     case ROLES.Doctor:
  //       this.isDoctor = true;
  //       break;
  //     case ROLES.DoctorAssistant:
  //       this.isDoctorAssistant = true;
  //       break;
  //   }
  //    // Fee validator for Doctor
  //    const feeControl = this.UserForm.get('fee');
  //    if(this.isDoctor){
  //     feeControl?.setValidators([Validators.required]);
  //     } else {  
  //       feeControl?.clearValidators();
  //       feeControl?.setValue(null); // Clear fee if not doctor
  //    }
  //    feeControl?.updateValueAndValidity(); // Update validation status
  //    const doctorControl = this.UserForm.get('doctorId');
  //    if(this.isDoctorAssistant){
  //     doctorControl?.setValidators([Validators.required]);
  //     } else {
  //       doctorControl?.clearValidators();
  //       doctorControl?.setValue(null); // Clear doctor selection if not assistant
  //    }
  //    doctorControl?.updateValueAndValidity(); // Update validation status
  // }
}
