import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';

import { APIPaths } from 'src/app/_common/constant';
import { matDialogRefStub, provideAppTesting } from '../../../../../testing/app-testing';
import { AddEditPatientAppointmentDialogData, PatientAppointmentDetail } from '../../../models/patient-appointment.models';
import { PatientAppointmentPaths } from '../../../Services/patient-appointment.service';
import { AddEditPatientAppointmentComponent } from './add-edit-patient-appointment.component';

const doctors = [
  { id: 'd1', userName: 'Dr Sara', fee: 1500 },
  { id: 'd2', userName: 'Dr Omar', fee: 0 },
];
/** The next given weekday (0 = Sunday) within a week, at noon local time (the date picker only allows the coming month). */
const nextWeekday = (weekday: number) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + (((weekday - date.getDay() + 7) % 7) || 7));
  return date;
};
const monday = () => nextWeekday(1);
const localIso = (date: Date) => {
  const shifted = new Date(date);
  shifted.setMinutes(shifted.getMinutes() - shifted.getTimezoneOffset());
  return shifted.toISOString();
};
const slotsAnswer = (...times: string[]) => ({
  success: true,
  message: '',
  data: { dayId: 1, doctorId: 'd1', doctorSlots: times.map((doctorTime) => ({ doctorTime })) },
});

describe('AddEditPatientAppointmentComponent', () => {
  let component: AddEditPatientAppointmentComponent;
  let fixture: ComponentFixture<AddEditPatientAppointmentComponent>;
  let http: HttpTestingController;
  let popup: jasmine.Spy;
  let close: jasmine.Spy;

  const holidaysPath = APIPaths.getDoctorHolidayByDoctorIdForPatientAppointment;

  /** Opens the dialog and answers the doctor list (and the patient, when editing). */
  function create(data: AddEditPatientAppointmentDialogData = {}, patient?: PatientAppointmentDetail) {
    TestBed.configureTestingModule({
      imports: [AddEditPatientAppointmentComponent],
      providers: [...provideAppTesting(data)],
    });
    fixture = TestBed.createComponent(AddEditPatientAppointmentComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    if (data.patientId) {
      http.expectOne((r) => r.url === PatientAppointmentPaths.getById).flush({ success: true, message: '', data: patient });
    }
    http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: doctors });
    fixture.detectChanges();
  }

  /** Doctor chosen, holidays answered. */
  function chooseDoctor(id = 'd1', holidays: { fromDate: string; toDate: string }[] = []) {
    component.PatientForm.controls.doctorId.setValue(id);
    component.onDoctorSelect(id);
    http.expectOne(holidaysPath).flush({ success: true, message: '', data: holidays });
  }

  /** Date chosen, slots answered. */
  function chooseDate(date: Date, ...times: string[]) {
    component.PatientForm.controls.appoitmentDate.setValue(date);
    component.onDateChange(date);
    http.expectOne(PatientAppointmentPaths.doctorSlots).flush(slotsAnswer(...times));
  }

  function fillRest() {
    component.PatientForm.patchValue({
      firstName: 'Ali',
      lastName: 'Khan',
      gender: 'Male',
      age: 30,
      phoneNumber: '03001234567',
      cnic: '35201-1234567-1',
      city: 'Lahore',
    });
  }

  beforeEach(() => {
    popup = spyOn(Swal, 'fire').and.resolveTo({} as SweetAlertResult);
    close = spyOn(matDialogRefStub, 'close');
  });
  afterEach(() => http.verify());

  it('should create', () => {
    create();
    expect(component).toBeTruthy();
  });

  describe('opening for a new appointment', () => {
    beforeEach(() => create());

    it('loads the doctors and offers them in the doctor list', () => {
      expect(component.DoctorList()).toEqual(doctors);
      expect(component.loading()).toBeFalse();
    });

    it('starts with an empty invalid form, the create title and a disabled save button', () => {
      const save = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
      expect(save.textContent).toContain('Create Appointment');
      expect(component.PatientForm.invalid).toBeTrue();
      expect(save.disabled).toBeTrue();
    });

    it('offers the genders, marital statuses and the seven week days', () => {
      expect(component.genderType.map((g) => g.id)).toEqual(['Male', 'Female', 'Other']);
      expect(component.materialType.map((m) => m.id)).toEqual(['Married', 'Single']);
      expect(component.weekDays.length).toBe(7);
      expect(component.weekDays[1]).toEqual({ id: 1, name: 'Monday' });
    });

    it('closes without a result on Cancel', () => {
      component.closeClick();
      expect(close).toHaveBeenCalledWith();
    });
  });

  describe('validation blocks saving', () => {
    beforeEach(() => create());

    it('sends nothing and marks the fields touched when the form is invalid', () => {
      component.AddEdit();
      http.expectNone(PatientAppointmentPaths.addEdit);
      expect(component.PatientForm.controls.firstName.touched).toBeTrue();
      expect(close).not.toHaveBeenCalled();
    });

    it('wants a CNIC with dashes (XXXXX-XXXXXXX-X)', () => {
      const cnic = component.PatientForm.controls.cnic;
      cnic.setValue('3520112345671');
      expect(cnic.valid).toBeFalse();
      cnic.setValue('35201-1234567-1');
      expect(cnic.valid).toBeTrue();
    });

    it('wants an 11 digit phone number', () => {
      const phone = component.PatientForm.controls.phoneNumber;
      phone.setValue('0300123');
      expect(phone.hasError('minlength')).toBeTrue();
      phone.setValue('0300123456a');
      expect(phone.hasError('pattern')).toBeTrue();
      phone.setValue('03001234567');
      expect(phone.valid).toBeTrue();
    });

    it('wants names of at least three letters and a numeric age of at most three digits', () => {
      const { firstName, age } = component.PatientForm.controls;
      firstName.setValue('Al');
      expect(firstName.hasError('minlength')).toBeTrue();
      firstName.setValue('Ali');
      expect(firstName.valid).toBeTrue();
      age.setValue('1234');
      expect(age.hasError('maxlength')).toBeTrue();
      age.setValue('30');
      expect(age.valid).toBeTrue();
    });
  });

  describe('CNIC formatting', () => {
    beforeEach(() => create());
    const typeCnic = (text: string) => component.formatCNIC({ target: { value: text } } as unknown as Event);

    it('adds the dashes while typing and ignores letters', () => {
      typeCnic('35201');
      expect(component.PatientForm.controls.cnic.value).toBe('35201');
      typeCnic('3520112');
      expect(component.PatientForm.controls.cnic.value).toBe('35201-12');
      typeCnic('35201-1234567x1');
      expect(component.PatientForm.controls.cnic.value).toBe('35201-1234567-1');
    });

    it('keeps the save button in step when typing makes the CNIC valid', () => {
      fillRest();
      chooseDoctor();
      chooseDate(monday(), '09:00 AM');
      component.selectSlot('09:00 AM');
      component.PatientForm.controls.cnic.setValue('');
      fixture.detectChanges();
      const save = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
      expect(save.disabled).toBeTrue();
      typeCnic('3520112345671');
      fixture.detectChanges();
      expect(save.disabled).toBeFalse();
    });
  });

  describe('choosing the doctor', () => {
    beforeEach(() => create());

    it('fills the (read only) fee, clears the slot and asks for the doctor holidays', () => {
      component.PatientForm.controls.timeSlot.setValue('09:00 AM');
      component.onDoctorSelect('d1');
      const req = http.expectOne(holidaysPath);
      expect(req.request.body).toEqual({ DoctorId: 'd1' });
      req.flush({ success: true, message: '', data: [{ fromDate: '2030-02-01', toDate: '2030-02-03' }] });

      expect(component.PatientForm.controls.doctorFee.value).toBe(1500);
      expect(component.selectedFee()).toBe(1500);
      expect(component.PatientForm.controls.timeSlot.value).toBeNull();
      expect(component.doctorHolidaysDates()).toEqual([{ from: new Date('2030-02-01'), to: new Date('2030-02-03') }]);
    });

    it('uses a fee of 0 for a doctor without a fee', () => {
      chooseDoctor('d2');
      expect(component.PatientForm.controls.doctorFee.value).toBe(0);
    });

    it('shows the server message and keeps working when the holidays cannot be loaded', () => {
      component.onDoctorSelect('d1');
      http.expectOne(holidaysPath).flush({ success: false, message: 'No holidays found', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'No holidays found' }));
      expect(component.doctorHolidaysDates()).toEqual([]);
      expect(component.loading()).toBeFalse();
    });
  });

  describe('loading the slots of a day', () => {
    beforeEach(() => create());

    it('asks for the weekday id, the doctor and the date in local ISO form', () => {
      chooseDoctor();
      component.onDateChange(monday());
      const req = http.expectOne(PatientAppointmentPaths.doctorSlots);
      expect(req.request.body).toEqual({ dayId: 1, doctorId: 'd1', appointmentDate: localIso(monday()) });
      req.flush(slotsAnswer('09:00 AM'));
    });

    it('does not ask before a doctor is chosen', () => {
      component.onDateChange(monday());
      http.expectNone(PatientAppointmentPaths.doctorSlots);
    });

    it('ignores an empty date', () => {
      chooseDoctor();
      component.onDateChange(null);
      http.expectNone(PatientAppointmentPaths.doctorSlots);
    });

    it('shows the first eight slots as buttons and pages through the rest', () => {
      const times = Array.from({ length: 10 }, (_, i) => `${String(i + 1).padStart(2, '0')}:00 AM`);
      chooseDoctor();
      chooseDate(monday(), ...times);
      fixture.detectChanges();

      const buttons = () => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.time-slot-btn')).map((b) => b.textContent?.trim());
      expect(buttons()).toEqual(times.slice(0, 8));

      component.scrollRight();
      fixture.detectChanges();
      expect(buttons()).toEqual(times.slice(8));
      component.scrollRight(); // already on the last page
      expect(component.currentPage()).toBe(1);

      component.scrollLeft();
      component.scrollLeft(); // already on the first page
      fixture.detectChanges();
      expect(component.currentPage()).toBe(0);
      expect(buttons()).toEqual(times.slice(0, 8));
    });

    it('selecting a slot fills the slot field and highlights the button', () => {
      chooseDoctor();
      chooseDate(monday(), '09:00 AM', '09:30 AM');
      fixture.detectChanges();
      const second = fixture.nativeElement.querySelectorAll('.time-slot-btn')[1] as HTMLButtonElement;
      second.click();
      fixture.detectChanges();
      expect(component.PatientForm.controls.timeSlot.value).toBe('09:30 AM');
      expect(second.classList).toContain('selected');
    });

    it('hides slots that have already passed when the day is today', () => {
      const day = monday();
      jasmine.clock().install();
      try {
        jasmine.clock().mockDate(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 10, 0));
        chooseDoctor();
        chooseDate(day, '09:00 AM', '10:00 AM', '02:30 PM', '12:15 AM', '12:30 PM');
        expect(component.doctorAvailibalTimeSlots()).toEqual(['10:00 AM', '02:30 PM', '12:30 PM']);
      } finally {
        jasmine.clock().uninstall();
      }
    });

    it('keeps every slot on a later day', () => {
      const day = monday();
      jasmine.clock().install();
      try {
        jasmine.clock().mockDate(new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1, 23, 0));
        chooseDoctor();
        chooseDate(day, '09:00 AM', '12:15 AM');
        expect(component.doctorAvailibalTimeSlots()).toEqual(['09:00 AM', '12:15 AM']);
      } finally {
        jasmine.clock().uninstall();
      }
    });

    it('shows an info popup and no slots when the doctor is not available that day', () => {
      chooseDoctor();
      component.onDateChange(monday());
      http.expectOne(PatientAppointmentPaths.doctorSlots).flush({ success: false, message: 'Doctor is not available', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'info', text: 'Doctor is not available' }));
      expect(component.paginatedSlots()).toEqual([]);
      expect(component.doctorAvailibalTimeSlots()).toEqual([]);
    });

    it('shows the server error text when the slot request fails', () => {
      chooseDoctor();
      component.onDateChange(monday());
      http.expectOne(PatientAppointmentPaths.doctorSlots).flush('boom', { status: 500, statusText: 'Server Error' });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
      expect(component.loading()).toBeFalse();
    });

    it('changing the doctor clears the offered slots', () => {
      chooseDoctor();
      chooseDate(monday(), '09:00 AM');
      chooseDoctor('d2');
      expect(component.paginatedSlots()).toEqual([]);
      expect(component.doctorAvailibalTimeSlots()).toEqual([]);
    });
  });

  describe('booking a new appointment', () => {
    beforeEach(() => {
      create();
      fillRest();
      chooseDoctor();
      chooseDate(monday(), '09:00 AM', '09:30 AM');
      component.selectSlot('09:30 AM');
      fixture.detectChanges();
    });

    it('enables the save button once everything is filled in', () => {
      const save = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
      expect(component.PatientForm.valid).toBeTrue();
      expect(save.disabled).toBeFalse();
    });

    it('saves the model (CNIC with dashes, weekday id, local ISO date) without a patient id, shows the message and closes with true', () => {
      component.AddEdit();
      expect(component.loading()).toBeTrue();
      const req = http.expectOne(PatientAppointmentPaths.addEdit);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        firstName: 'Ali',
        lastName: 'Khan',
        gender: 'Male',
        doctorId: 'd1',
        doctorFee: 1500,
        age: 30,
        appoitmentDate: localIso(monday()),
        timeSlot: '09:30 AM',
        phoneNumber: '03001234567',
        cnic: '35201-1234567-1',
        city: 'Lahore',
        bloodType: null,
        maritalStatus: null,
        patientCheckUpDayId: 1,
      });
      req.flush({ success: true, message: 'Appointment booked', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Appointment booked' }));
      expect(close).toHaveBeenCalledWith(true);
    });

    it('submitting the form with the Create button saves too', () => {
      (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
      http.expectOne(PatientAppointmentPaths.addEdit).flush({ success: true, message: 'ok', data: null });
      expect(close).toHaveBeenCalledWith(true);
    });

    it('shows the server message, stays open and stops the spinner when the server refuses', () => {
      component.AddEdit();
      http.expectOne(PatientAppointmentPaths.addEdit).flush({ success: false, message: 'Slot already booked', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Slot already booked' }));
      expect(close).not.toHaveBeenCalled();
      expect(component.loading()).toBeFalse();
    });

    it('stops the spinner and stays open when the request fails', () => {
      component.AddEdit();
      http.expectOne(PatientAppointmentPaths.addEdit).flush('boom', { status: 500, statusText: 'Server Error' });
      expect(close).not.toHaveBeenCalled();
      expect(component.loading()).toBeFalse();
    });
  });

  describe('editing an appointment', () => {
    const detail: PatientAppointmentDetail = {
      patientId: 'p1',
      firstName: 'Ali',
      lastName: 'Khan',
      doctorName: 'Dr Sara',
      gender: 'Male',
      doctorId: 'd1',
      appoitmentDate: localIso(monday()),
      age: 30,
      patientCheckUpDayId: 1,
      phoneNumber: '03001234567',
      city: 'Lahore',
      bloodType: 'A+',
      timeSlot: '09:00 AM',
      cnic: '35201-1234567-1',
      maritalStatus: 'Single',
      doctorFee: 1500,
      vM_DoctorTimeSlotsPerDay: { dayId: 1, doctorId: 'd1', doctorSlots: [{ doctorTime: '09:00 AM' }, { doctorTime: '09:30 AM' }] },
    };

    beforeEach(() => create({ patientId: 'p1' }, detail));

    it('asks for the patient by id', () => {
      // answered in create(); the request itself is asserted here through the form it filled
      expect(component.PatientForm.getRawValue()).toEqual(jasmine.objectContaining({ firstName: 'Ali', cnic: '35201-1234567-1', doctorId: 'd1', bloodType: 'A+' }));
    });

    it('fills the form, the slot field and the slot buttons from the saved appointment', () => {
      fixture.detectChanges();
      expect(component.PatientForm.controls.timeSlot.value).toBe('09:00 AM');
      expect(component.paginatedSlots()).toEqual(['09:00 AM', '09:30 AM']);
      expect(component.selectedSlot()).toBe('09:00 AM');
      expect(component.PatientForm.valid).toBeTrue();
      const save = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
      expect(save.textContent).toContain('Update Appointment');
      expect(save.disabled).toBeFalse();
    });

    it('saves with the patient id and the weekday id the server sent', () => {
      component.AddEdit();
      const req = http.expectOne(PatientAppointmentPaths.addEdit);
      expect(req.request.body).toEqual(jasmine.objectContaining({
        patientId: 'p1',
        patientCheckUpDayId: 1,
        firstName: 'Ali',
        doctorFee: 1500,
        timeSlot: '09:00 AM',
        cnic: '35201-1234567-1',
        bloodType: 'A+',
        maritalStatus: 'Single',
      }));
      req.flush({ success: true, message: 'Updated', data: null });
      expect(close).toHaveBeenCalledWith(true);
    });

    it('sends a number (not the week-day object) as the weekday id after the date was changed', () => {
      chooseDoctor('d1');
      chooseDate(nextWeekday(3), '10:00 AM'); // a Wednesday
      component.selectSlot('10:00 AM');
      component.AddEdit();
      const req = http.expectOne(PatientAppointmentPaths.addEdit);
      expect(req.request.body.patientCheckUpDayId).toBe(3);
      req.flush({ success: true, message: 'Updated', data: null });
    });
  });

  it('shows the server error text when the appointment cannot be loaded', () => {
    TestBed.configureTestingModule({ imports: [AddEditPatientAppointmentComponent], providers: [...provideAppTesting({ patientId: 'p1' })] });
    fixture = TestBed.createComponent(AddEditPatientAppointmentComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne((r) => r.url === PatientAppointmentPaths.getById).flush('boom', { status: 500, statusText: 'Server Error' });
    http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: [] });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
  });
});
