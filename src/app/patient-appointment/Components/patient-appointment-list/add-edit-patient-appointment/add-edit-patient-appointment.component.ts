import { NgClass } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';

import { Helpers } from 'src/app/_common/_helper/app_helper';
import { DayOfWeek, Gendertype, MaterialType } from 'src/app/_common/_helper/enum';
import { IdoctorDto } from 'src/app/_common/_interfaces/doctor/IdoctorDto';
import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage, showInfoMessage } from 'src/app/_common/messages';
import { DoctorHolidayService } from 'src/app/doctor-holiday-management/Services/doctor-holiday.service';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { Messages } from 'src/app/shared/Validators/validation-messages';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';
import {
  AddEditPatientAppointmentDialogData,
  PatientAppointmentDetail,
  SavePatientAppointmentRequest,
} from '../../../models/patient-appointment.models';
import { PatientAppointmentService } from '../../../Services/patient-appointment.service';

/** The part of a doctor-holiday answer this dialog reads. */
interface HolidayRange {
  fromDate: string;
  toDate: string;
}

@Component({
  selector: 'app-add-edit-patient-appointment',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    NgClass,
  ],
  templateUrl: './add-edit-patient-appointment.component.html',
  styleUrl: './add-edit-patient-appointment.component.scss',
})
export class AddEditPatientAppointmentComponent implements OnInit {
  private readonly patientAppointmentService = inject(PatientAppointmentService);
  private readonly doctorHolidayService = inject(DoctorHolidayService);
  private readonly dialogRef = inject(MatDialogRef<AddEditPatientAppointmentComponent>);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  readonly data = inject<AddEditPatientAppointmentDialogData>(MAT_DIALOG_DATA);

  readonly validationMessages = Messages.validation_messages;
  readonly bloodTypes: string[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', 'Others'];
  readonly genderType = Helpers.enumStringToArray(Gendertype);
  readonly materialType = Helpers.enumStringToArray(MaterialType);
  readonly weekDays = Helpers.enumToArray(DayOfWeek) as { id: number; name: string }[];
  readonly minDate = new Date();
  /** Next month is the furthest day an appointment can be booked. */
  readonly maxDate = new Date(new Date().setMonth(new Date().getMonth() + 1));
  readonly slotsPerPage = 8;

  readonly loading = signal(false);
  readonly DoctorList = signal<IdoctorDto[]>([]);
  readonly doctorAvailibalTimeSlots = signal<string[]>([]);
  readonly paginatedSlots = signal<string[]>([]);
  readonly currentPage = signal(0);
  readonly selectedSlot = signal('');
  readonly selectedFee = signal<number | null>(null);
  readonly doctorHolidaysDates = signal<{ from: Date; to: Date }[]>([]);

  readonly PatientForm = this.fb.group({
    firstName: this.fb.control('', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.maxLength(30), Validators.minLength(3)])),
    lastName: this.fb.control('', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.maxLength(30), Validators.minLength(3)])),
    gender: this.fb.control<string | null>(null, Validators.required),
    doctorId: this.fb.control<string | null>(null, Validators.required),
    doctorFee: this.fb.control<number | null>(null, Validators.required),
    age: this.fb.control<number | string>('', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.Num), Validators.minLength(1), Validators.maxLength(3)])),
    appoitmentDate: this.fb.control<Date | string>('', Validators.compose([NoWhitespaceValidator, Validators.required])),
    timeSlot: this.fb.control<string | null>('', Validators.compose([NoWhitespaceValidator, Validators.required])),
    phoneNumber: this.fb.control('', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.Num), Validators.minLength(11), Validators.maxLength(11)])),
    cnic: this.fb.control('', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.CnicPattern), Validators.minLength(15), Validators.maxLength(15)])),
    city: this.fb.control('', Validators.compose([NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50), Validators.minLength(3)])),
    bloodType: this.fb.control<string | null>(null),
    maritalStatus: this.fb.control<string | null>(null),
  });

  /** The form's status as a signal, so the OnPush template sees changes made by async code. */
  readonly formStatus = signal(this.PatientForm.status);

  private selectedDoctorId: string | null = null;
  /** Weekday number (0 = Sunday) of the appointment date; sent as `patientCheckUpDayId`. */
  private patientCheckUpDayId: number | null = null;

  constructor() {
    this.PatientForm.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((status) => this.formStatus.set(status));
  }

  ngOnInit(): void {
    if (this.data.patientId) {
      this.GetPatient();
    }
    this.GetAllDoctors();
  }

  GetPatient() {
    this.loading.set(true);
    this.patientAppointmentService
      .getPatientAppointmentById(this.data.patientId ?? '')
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          if (result) {
            this.fillForm(result.data);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  GetAllDoctors() {
    this.loading.set(true);
    this.patientAppointmentService
      .getAllDoctors()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          if (result) {
            this.DoctorList.set(result.data ?? []);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  onDoctorSelect(doctorId: string) {
    this.selectedDoctorId = doctorId;
    this.doctorAvailibalTimeSlots.set([]);
    this.paginatedSlots.set([]);

    this.PatientForm.controls.timeSlot.setValue(null);
    this.PatientForm.controls.timeSlot.markAsUntouched();

    this.GetSelectedDoctorHolidays(doctorId);

    const selectedDoctor = this.DoctorList().find((doc) => doc.id === doctorId);
    this.selectedFee.set(selectedDoctor?.fee ? selectedDoctor.fee : 0);
    this.PatientForm.controls.doctorFee.setValue(this.selectedFee());
    this.updatePaginatedSlots();
  }

  GetSelectedDoctorHolidays(doctorId: string) {
    this.loading.set(true);
    this.doctorHolidayService
      .getDoctorHolidayByDoctorIdForPatientAppointment({ DoctorId: String(doctorId) })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result: { data: HolidayRange[] } | false) => {
          if (result) {
            this.doctorHolidaysDates.set(
              result.data.map((holiday) => ({ from: new Date(holiday.fromDate), to: new Date(holiday.toDate) })),
            );
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  /** Saves the appointment (the server's message is shown by the service) and closes the dialog on success. */
  AddEdit() {
    if (this.PatientForm.invalid) {
      this.PatientForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const raw = this.PatientForm.getRawValue();
    const request: SavePatientAppointmentRequest = {
      ...raw,
      appoitmentDate: this.toLocalIsoString(raw.appoitmentDate),
      patientCheckUpDayId: this.patientCheckUpDayId,
    };
    if (this.data.patientId) {
      request.patientId = this.data.patientId;
    }

    this.patientAppointmentService.addEditPatientAppointment(request).subscribe({
      next: (response) => {
        if (response.success) {
          this.dialogRef.close(true);
        } else {
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false),
    });
  }

  /** Its close the dialog */
  closeClick() {
    this.dialogRef.close();
  }

  fetchAvailableSlots(dayId: number, date: Date) {
    this.loading.set(true);
    const userSelectedDate = new Date(date);
    userSelectedDate.setMinutes(userSelectedDate.getMinutes() - userSelectedDate.getTimezoneOffset());

    this.patientAppointmentService
      .getDoctorAppointmentsSlotsOfDay({
        dayId,
        doctorId: this.selectedDoctorId ?? '',
        appointmentDate: userSelectedDate.toISOString(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          if (!result.success) {
            this.doctorAvailibalTimeSlots.set([]);
            this.paginatedSlots.set([]);
            showInfoMessage(result.message);
            return;
          }
          const currentTime = new Date();
          const isToday =
            currentTime.getFullYear() === userSelectedDate.getFullYear() &&
            currentTime.getMonth() === userSelectedDate.getMonth() &&
            currentTime.getDate() === userSelectedDate.getDate();

          this.doctorAvailibalTimeSlots.set(
            result.data.doctorSlots
              .filter((slot) => !isToday || this.isSlotInFuture(slot.doctorTime, currentTime))
              .map((slot) => slot.doctorTime),
          );
          this.updatePaginatedSlots();
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  selectSlot(time: string) {
    this.selectedSlot.set(time);
    this.PatientForm.controls.timeSlot.setValue(time);
  }

  updatePaginatedSlots() {
    const slots = this.doctorAvailibalTimeSlots();
    if (slots.length === 0) return;
    const startIndex = this.currentPage() * this.slotsPerPage;
    this.paginatedSlots.set(slots.slice(startIndex, startIndex + this.slotsPerPage));
  }

  scrollLeft() {
    if (this.currentPage() > 0) {
      this.currentPage.update((page) => page - 1);
      this.updatePaginatedSlots();
    }
  }

  scrollRight() {
    if ((this.currentPage() + 1) * this.slotsPerPage < this.doctorAvailibalTimeSlots().length) {
      this.currentPage.update((page) => page + 1);
      this.updatePaginatedSlots();
    }
  }

  /** Shows the CNIC as XXXXX-XXXXXXX-X while the user types digits. */
  formatCNIC(event: Event) {
    let value = (event.target as HTMLInputElement).value.replace(/\D/g, '');
    if (value.length > 5) value = value.slice(0, 5) + '-' + value.slice(5);
    if (value.length > 13) value = value.slice(0, 13) + '-' + value.slice(13);
    this.PatientForm.controls.cnic.setValue(value, { emitEvent: false });
    this.formStatus.set(this.PatientForm.status);
  }

  onDateChange(selectedDate: Date | null) {
    if (!selectedDate) return;
    const date = new Date(selectedDate);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const day = this.weekDays.find((weekDay) => weekDay.name.toLocaleLowerCase() === dayName.toLocaleLowerCase());
    this.patientCheckUpDayId = day?.id ?? null;

    if (day && this.selectedDoctorId) {
      this.fetchAvailableSlots(day.id, date);
    }
  }

  private fillForm(detail: PatientAppointmentDetail) {
    this.doctorAvailibalTimeSlots.set(detail.vM_DoctorTimeSlotsPerDay?.doctorSlots?.map((slot) => slot.doctorTime) ?? []);
    this.updatePaginatedSlots();
    this.selectedDoctorId = detail.doctorId;
    this.patientCheckUpDayId = detail.patientCheckUpDayId;
    this.selectSlot(detail.timeSlot);
    this.PatientForm.patchValue({
      firstName: detail.firstName,
      lastName: detail.lastName,
      gender: detail.gender,
      doctorId: detail.doctorId,
      doctorFee: detail.doctorFee,
      age: detail.age,
      appoitmentDate: detail.appoitmentDate,
      timeSlot: detail.timeSlot,
      phoneNumber: detail.phoneNumber,
      cnic: detail.cnic,
      city: detail.city,
      bloodType: detail.bloodType,
      maritalStatus: detail.maritalStatus,
    });
    this.formStatus.set(this.PatientForm.status);
  }

  /** "09:30 AM" is still ahead of `now` (the same-day slot filter). */
  private isSlotInFuture(doctorTime: string, now: Date): boolean {
    const timeParts = doctorTime.match(/(\d+):(\d+) (AM|PM)/);
    if (!timeParts) return false;

    let hours = parseInt(timeParts[1], 10);
    const minutes = parseInt(timeParts[2], 10);
    const isPM = timeParts[3] === 'PM';
    if (isPM && hours !== 12) hours += 12;
    if (!isPM && hours === 12) hours = 0; // 12 AM is 00:xx

    return hours * 60 + minutes >= now.getHours() * 60 + now.getMinutes();
  }

  /** The chosen date as an ISO date-time in local time (the API stores the picked day). */
  private toLocalIsoString(value: Date | string): string {
    const date = new Date(value);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString();
  }
}
