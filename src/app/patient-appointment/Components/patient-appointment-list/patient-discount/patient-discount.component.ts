
import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialog, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { PatientAppointmentService } from 'src/app/patient-appointment/Services/patient-appointment.service';
import { Messages } from 'src/app/shared/Validators/validation-messages';
import { showErrorMessage, showInfoMessage, showSuccessMessage } from 'src/app/_common/messages';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@ngx-translate/core';
@Component({
    selector: 'app-patient-discount',
    imports: [
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        ReactiveFormsModule,
        TranslatePipe
    ],
    templateUrl: './patient-discount.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './patient-discount.component.scss'
})
export class PatientDiscountComponent {
  PatientForm: FormGroup;
  loading:boolean= true;
  patientFullName:string;
  isEdit:boolean=false;
  validationMessages = Messages.validation_messages;
  patientCheckUpDayId: any;
  constructor(public patientAppointmentService: PatientAppointmentService,private fb: FormBuilder, protected router: Router, private dialogref: MatDialogRef<PatientDiscountComponent>,
      private dilog: MatDialog, @Inject(MAT_DIALOG_DATA) public data: any){

  }
  ngOnInit(): void {
    this.validateform();
    if(this.data.patientId)
    {
      this.isEdit=true;
    }
    this.patientFullName= this.data.firstName + '' + this.data.lastName;
    this.loading=false
  }
    validateform() {
        this.PatientForm = this.fb.group({
          discountFee : [null, Validators.required],
        });
    }
    AddEdit(){
      let model = Object.assign({}, this.PatientForm.getRawValue());

      // If patientId is in the form of a string with `{}` around it, remove them
      if (this.data.patientId) {
        // Assuming this.data.patientId is a string, clean it up
        model.patientId = this.data.patientId.replace(/[{}]/g, ""); // Removes curly braces
        model.doctorId = this.data.doctorId;
      }
          this.patientAppointmentService.addEditPatientDiscount(model).subscribe((data: any) => {
            if(data.success)
            {
              showSuccessMessage(data.message);
              this.dialogref.close(true);
            }
            else{
              showErrorMessage(data.message);
              this.loading = false;
            }
            
          });
    }
   //Its Close The DialogRef Modal
   closeClick() {
    this.dialogref.close();
  }

}

