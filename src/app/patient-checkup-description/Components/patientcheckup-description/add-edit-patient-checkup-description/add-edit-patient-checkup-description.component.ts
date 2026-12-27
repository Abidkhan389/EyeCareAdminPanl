
import { Component, Inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialog, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Helpers } from 'src/app/_common/_helper/app_helper';
import { Eyes, EyeDistance } from 'src/app/_common/_helper/enum';
import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage, showSuccessMessage } from 'src/app/_common/messages';
import { MedicinesService } from 'src/app/medicine-management/Services/medicines.service';
import { PatientCheckUpDescriptionService } from 'src/app/patient-checkup-description/Services/patient-check-up-description.service';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { Messages } from 'src/app/shared/Validators/validation-messages';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
@Component({
    selector: 'app-add-edit-patient-checkup-description',
    imports: [
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatIconModule,
        MatButtonModule,
        MatCheckboxModule,
        MatProgressSpinnerModule,
        ReactiveFormsModule,
    ],
    templateUrl: './add-edit-patient-checkup-description.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './add-edit-patient-checkup-description.component.scss'
})
export class AddEditPatientCheckupDescriptionComponent implements OnInit {
  PatientDescriptionForm: FormGroup;
  loading: boolean = false;
  validationMessages = Messages.validation_messages;
  hide = true;
  MedicineOption: any = [];
  patientDescription: any;
  medicineList: any;
  editCase: boolean = false;
  monthDays: number[] = Array.from({ length: 60 }, (_, i) => i + 1);
  medicinePotencyListArray: any[] = []; 
  constructor(public patientCheckUpDescriptionService: PatientCheckUpDescriptionService, private medicineService: MedicinesService, private fb: FormBuilder, protected router: Router, private dialogref: MatDialogRef<AddEditPatientCheckupDescriptionComponent>,
    private dilog: MatDialog, @Inject(MAT_DIALOG_DATA) public data: any) {

  }
  ngOnInit(): void {
    this.validateform();
    if (this.data.patient) {
      this.editCase = false;
      this.getDoctorMedicine(this.data.patient.doctorId)
    }
    if (this.data.prescriptionObj) {
      this.editCase = true;
      this.getDoctorMedicine(this.data.prescriptionObj.doctorId)
      this.GetPatiencheckupDescription(this.data.prescriptionObj.prescriptionId, (data: { [x: string]: any; doctorTimeSlots?: any; dayIds?: any }) => {
        if (data) {
          this.PatientDescriptionForm.patchValue(data);

          this.MedicineOption = this.PatientDescriptionForm.get('medicine') as FormArray;

          // Clear existing medicine form array
          this.MedicineOption.clear();

          // Add new medicine form controls from backend data
          // Add new medicine form controls from backend data
          if (data['medicine'] && data['medicine'].length > 0) {
            data['medicine'].forEach((item: any, index: number) => {
              const medicineForm = this.createMedicineForm(); // create form group
              this.MedicineOption.push(medicineForm); // add to FormArray
          
              // Fetch potency for this specific medicineId
              this.medicineService.GetDoctorMedicinePotencyById({ medicineId: item.medicineId }).subscribe(result => {
                if (result) {
                  this.medicinePotencyListArray[index] = result.data; // save per-row potency list
          
                  // Now patch after potency is available
                  medicineForm.patchValue(item);
                }
              });
            });
          }
          

        }
      });
    }

  }
  getDoctorMedicine(doctorId: any) {
    this.loading = true;
    let model = Object.assign({});
    model.doctorId = doctorId
    this.medicineService.getAllDoctorMedicine(model).pipe(
      finalize(() => {
        this.loading = false;
      }))
      .subscribe(result => {
        if (result) {
          this.medicineList = result.data;
        }
      },
        error => {
          showErrorMessage(ResultMessages.serverError);
        });
  }
  // Fetch potency from backend
  OnMedicineChangeFetchPotency(medicineId: any,index: number) {
    let model = Object.assign({});
    model.medicineId = medicineId
    this.medicineService.GetDoctorMedicinePotencyById(model).pipe(
      finalize(() => {
        this.loading = false;
      }))
      .subscribe(result => {
        if (result) {
          this.medicinePotencyListArray[index] = result.data;
        }
      },
        error => {
          showErrorMessage(ResultMessages.serverError);
        });
  }
  validateform() {
    this.PatientDescriptionForm = this.fb.group({
      complaintOf: ['', Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(1000), Validators.minLength(5)])],
      diagnosis: ['', Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(1000), Validators.minLength(5)])],
      plan: ['', Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(1000), Validators.minLength(5)])],
      medicine: this.fb.array([]),
      leftVision: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      rightVision: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      leftMG: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      rightMG: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      leftEOM: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      rightEom: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      leftOrtho: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      rightOrtho: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      leftTension: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      rightTension: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      leftAntSegment: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      rightAntSegment: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      leftDisc: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      rightDisc: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      leftMacula: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      rightMacula: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      leftPeriphery: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
      rightPeriphery: [null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex),])],
    });
  }
  //Add medicine with  Option
  addMedicine(val?: any, type?: any) {
    this.MedicineOption = this.PatientDescriptionForm.get('medicine') as FormArray;
    this.MedicineOption.push(this.createMedicineForm(val, type));
  }
  createMedicineForm(item?: any, type?: any) {
    return this.fb.group({
      id: [null],
      medicineId: [null, Validators.compose([Validators.required])],
      potencyId: [null, Validators.compose([Validators.required])],
      durationInDays: [null, Validators.compose([Validators.required])],
      morning: [false],
      afternoon: [false],
      evening: [false],
      night: [false],
      repeatEveryHours: [false],
      repeatEveryTwoHours: [false],
    });
  }
  // Remove medicine at a specific index
  removeMedicine(index: number) {
    this.getMedicineArray().removeAt(index);
  }
  // Get the medicine FormArray
  getMedicineArray(): FormArray {
    return this.PatientDescriptionForm.get('medicine') as FormArray;
  }
  GetPatiencheckupDescription(id: any, callback: any) {
    this.loading = true;
    let model = Object.assign({});
    model.id = id
    this.patientCheckUpDescriptionService.GetPatientDescriptionById(model).pipe(
      finalize(() => {
        this.loading = false;
      }))
      .subscribe(result => {
        if (result) {
          callback(result.data);
        }
      },
        error => {
          showErrorMessage(ResultMessages.serverError);
        });

  }
  AddEdit() {

    this.loading = true;
    let model = Object.assign({}, this.PatientDescriptionForm.getRawValue());
    if (this.editCase) {
      model.id = this.data.prescriptionObj.prescriptionId
      model.patientId = this.data.prescriptionObj.patientId
      model.doctorId = this.data.prescriptionObj.doctorId
    }
    else {
      model.patientId = this.data.patient.patientId
      model.doctorId = this.data.patient.doctorId
    }

    this.patientCheckUpDescriptionService.addPatientDescription(model).subscribe((data: any) => {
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
  //Its Close The DialogRef Modal
  closeClick() {

    this.dialogref.close();
  }
}
