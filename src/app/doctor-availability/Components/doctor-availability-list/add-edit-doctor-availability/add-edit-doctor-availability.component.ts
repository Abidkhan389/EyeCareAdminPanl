import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';

import { Helpers } from 'src/app/_common/_helper/app_helper';
import { DayOfWeek, DoctorAvailabalTime } from 'src/app/_common/_helper/enum';
import { ResultMessages } from 'src/app/_common/constant';
import { IdoctorDto } from 'src/app/_common/_interfaces/doctor/IdoctorDto';
import { LookUpService } from 'src/app/_common/_services/look-up.service';
import { showErrorMessage } from 'src/app/_common/messages';
import { Messages } from 'src/app/shared/Validators/validation-messages';
import { atLeastOneItemValidator } from 'src/app/shared/Validators/validators';
import { DoctorTimeSlot } from '../../../models/doctor-availability.model';
import { DoctorAvailabilityService } from '../../../Services/doctor-availability.service';

/** What the list passes when opening the dialog: the availability to edit, none to create. */
export interface AddEditDoctorAvailabilityData {
  id?: string;
  IsReadOnly?: boolean;
}

type SlotForm = FormGroup<{
  startTime: FormControl<string>;
  endTime: FormControl<string>;
}>;

@Component({
  selector: 'app-add-edit-doctor-availability',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
  ],
  templateUrl: './add-edit-doctor-availability.component.html',
  styleUrl: './add-edit-doctor-availability.component.scss',
})
export class AddEditDoctorAvailabilityComponent implements OnInit {
  private readonly service = inject(DoctorAvailabilityService);
  private readonly lookUp = inject(LookUpService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AddEditDoctorAvailabilityComponent>);
  protected readonly data = inject<AddEditDoctorAvailabilityData>(MAT_DIALOG_DATA);

  readonly validationMessages = Messages.validation_messages;
  readonly weekDays = Helpers.enumToArray(DayOfWeek) as { id: number; name: string }[];
  readonly doctorappointmentDurationMinutes = Helpers.enumToArray(DoctorAvailabalTime) as { id: number; name: string }[];

  readonly doctorAvailabilityForm = this.fb.group({
    doctorId: this.fb.control<string | null>(null, Validators.required),
    appointmentDurationMinutes: this.fb.control<number | null>(null, Validators.required),
    dayIds: this.fb.control<number[]>([]),
    doctorTimeSlots: this.fb.array<SlotForm>([], atLeastOneItemValidator),
  });

  readonly doctorList = signal<IdoctorDto[]>([]);
  readonly editMode = signal(false);
  /** The slot rows shown; replaced whenever slots are added, removed or loaded (the FormArray itself is mutated in place). */
  readonly slotControls = signal<SlotForm[]>([]);
  readonly selectedDayIds = toSignal(this.doctorAvailabilityForm.controls.dayIds.valueChanges, { initialValue: [] as number[] });
  private readonly status = toSignal(this.doctorAvailabilityForm.statusChanges, {
    initialValue: this.doctorAvailabilityForm.status,
  });
  readonly formInvalid = computed(() => this.status() === 'INVALID');

  private readonly pending = signal(0);
  readonly loading = computed(() => this.pending() > 0);

  ngOnInit(): void {
    if (this.data.id) {
      this.loadAvailability(this.data.id);
    }
    this.getAllDoctors();
  }

  private loadAvailability(id: string): void {
    this.begin();
    this.service
      .getById(id)
      .pipe(finalize(() => this.end()))
      .subscribe({
        next: (response) => {
          if (!response.success || !response.data) return;
          const availability = response.data;
          this.editMode.set(true);
          this.doctorAvailabilityForm.patchValue({
            doctorId: availability.doctorId,
            appointmentDurationMinutes: availability.appointmentDurationMinutes,
            dayIds: [availability.dayId],
          });
          const slots = this.slotsArray();
          slots.clear();
          availability.doctorTimeSlots?.forEach((slot) => slots.push(this.createSlotForm(slot)));
          this.slotControls.set([...slots.controls]);
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  getAllDoctors(): void {
    this.begin();
    this.lookUp
      .getAllDoctors()
      .pipe(finalize(() => this.end()))
      .subscribe((doctors) => this.doctorList.set(doctors));
  }

  addTimeSlot(): void {
    this.slotsArray().push(this.createSlotForm());
    this.slotControls.set([...this.slotsArray().controls]);
  }

  removeStartEndTimeOption(index: number): void {
    this.slotsArray().removeAt(index);
    this.slotControls.set([...this.slotsArray().controls]);
  }

  onDaySelect(dayId: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const control = this.doctorAvailabilityForm.controls.dayIds;
    const current = control.value;
    control.setValue(checked ? [...current, dayId] : current.filter((id) => id !== dayId));
  }

  isDaySelected(dayId: number): boolean {
    return this.selectedDayIds().includes(dayId);
  }

  AddEdit(): void {
    if (this.doctorAvailabilityForm.invalid) return;
    const raw = this.doctorAvailabilityForm.getRawValue();
    this.begin();
    this.service
      .addEdit({
        ...(this.data.id ? { id: this.data.id } : {}),
        doctorId: raw.doctorId ?? '',
        appointmentDurationMinutes: raw.appointmentDurationMinutes ?? 0,
        dayIds: raw.dayIds,
        doctorTimeSlots: raw.doctorTimeSlots,
      })
      .pipe(finalize(() => this.end()))
      .subscribe((response) => {
        if (response.success) {
          this.dialogRef.close(true);
        }
      });
  }

  closeClick(): void {
    this.dialogRef.close();
  }

  private slotsArray() {
    return this.doctorAvailabilityForm.controls.doctorTimeSlots;
  }

  /** A start/end pair; a new one starts at the current time, an edited one at the saved times. */
  private createSlotForm(slot?: DoctorTimeSlot): SlotForm {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    return this.fb.group({
      startTime: [slot?.startTime || currentTime, Validators.required],
      endTime: [slot?.endTime || currentTime, Validators.required],
    });
  }

  private begin(): void {
    this.pending.update((n) => n + 1);
  }

  private end(): void {
    this.pending.update((n) => n - 1);
  }
}


