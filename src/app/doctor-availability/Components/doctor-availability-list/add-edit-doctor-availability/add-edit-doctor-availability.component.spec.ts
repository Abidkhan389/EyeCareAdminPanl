import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { APIPaths, ResultMessages } from 'src/app/_common/constant';
import { provideAppTesting } from 'src/testing/app-testing';
import { AddEditDoctorAvailabilityComponent } from './add-edit-doctor-availability.component';

const doctors = [
  { id: 'd-1', userName: 'Dr A', fee: 1000 },
  { id: 'd-2', userName: 'Dr B', fee: 2000 },
];

describe('AddEditDoctorAvailabilityComponent', () => {
  let fixture: ComponentFixture<AddEditDoctorAvailabilityComponent>;
  let component: AddEditDoctorAvailabilityComponent;
  let http: HttpTestingController;
  let dialogRef: { close: jasmine.Spy };
  let fire: jasmine.Spy;

  const byIdUrl = (r: { url: string }) => r.url === APIPaths.getByIdDoctorAvaibality;

  async function setup(data: { id?: string } = {}) {
    dialogRef = { close: jasmine.createSpy('close') };
    await TestBed.configureTestingModule({
      imports: [AddEditDoctorAvailabilityComponent],
      providers: [...provideAppTesting(data), { provide: MatDialogRef, useValue: dialogRef }],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fire = jasmine.isSpy(Swal.fire) ? (Swal.fire as jasmine.Spy) : spyOn(Swal, 'fire').and.resolveTo({} as never);
    fixture = TestBed.createComponent(AddEditDoctorAvailabilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }
  const flushDoctors = () => {
    http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: doctors });
    fixture.detectChanges();
  };
  const saveButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button[type="submit"]');
  const fillValid = () => {
    component.doctorAvailabilityForm.patchValue({ doctorId: 'd-1', appointmentDurationMinutes: 20 });
    component.addTimeSlot();
    component.slotControls()[0].setValue({ startTime: '09:00', endTime: '11:30' });
    fixture.detectChanges();
  };

  afterEach(() => http.verify());

  describe('creating', () => {
    beforeEach(async () => {
      await setup();
      flushDoctors();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('loads the doctors and shows the spinner only while loading', async () => {
      expect(component.doctorList()).toEqual(doctors);
      expect(component.loading()).toBeFalse();
      expect(fixture.nativeElement.querySelector('mat-spinner')).toBeNull();
    });

    it('shows the spinner until the doctors arrive', async () => {
      TestBed.resetTestingModule();
      await setup();
      expect(fixture.nativeElement.querySelector('mat-spinner')).not.toBeNull();
      flushDoctors();
      expect(fixture.nativeElement.querySelector('mat-spinner')).toBeNull();
    });

    it('titles the button "Create" and blocks saving until the form is valid', () => {
      expect(saveButton().textContent).toContain('Create');
      expect(saveButton().disabled).toBeTrue();
      component.doctorAvailabilityForm.patchValue({ doctorId: 'd-1', appointmentDurationMinutes: 15 });
      fixture.detectChanges();
      expect(saveButton().disabled).toBeTrue(); // still no time slot

      component.addTimeSlot();
      fixture.detectChanges();
      expect(saveButton().disabled).toBeFalse();
    });

    it('does not post when the form is invalid', () => {
      component.doctorAvailabilityForm.controls.doctorId.markAsTouched();
      component.AddEdit();
      http.expectNone(APIPaths.addEditDoctorAvaibality);
      expect(saveButton().disabled).toBeTrue();
    });

    it('adds and removes time slot rows', () => {
      component.addTimeSlot();
      component.addTimeSlot();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('input[type="time"]').length).toBe(4);
      component.removeStartEndTimeOption(0);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('input[type="time"]').length).toBe(2);
    });

    it('a new slot starts at the current time as HH:mm', () => {
      component.addTimeSlot();
      const { startTime, endTime } = component.slotControls()[0].getRawValue();
      expect(startTime).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      expect(endTime).toBe(startTime);
    });

    it('ticks and unticks days', () => {
      const boxes = fixture.nativeElement.querySelectorAll('input[type="checkbox"]') as NodeListOf<HTMLInputElement>;
      expect(boxes.length).toBe(7);
      boxes[1].click();
      boxes[3].click();
      fixture.detectChanges();
      expect(component.doctorAvailabilityForm.getRawValue().dayIds).toEqual([1, 3]);
      expect(component.isDaySelected(3)).toBeTrue();
      boxes[1].click();
      expect(component.doctorAvailabilityForm.getRawValue().dayIds).toEqual([3]);
      expect(component.isDaySelected(1)).toBeFalse();
    });

    it('posts the model without an id and closes with true after the success popup', () => {
      fillValid();
      component.onDaySelect(2, { target: { checked: true } } as unknown as Event);
      component.AddEdit();

      const req = http.expectOne(APIPaths.addEditDoctorAvaibality);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        doctorId: 'd-1',
        appointmentDurationMinutes: 20,
        dayIds: [2],
        doctorTimeSlots: [{ startTime: '09:00', endTime: '11:30' }],
      });
      expect(component.loading()).toBeTrue();
      req.flush({ success: true, message: 'Saved', data: null });

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Saved' }));
      expect(dialogRef.close).toHaveBeenCalledWith(true);
      expect(component.loading()).toBeFalse();
    });

    it('shows the error and stays open (and not stuck loading) when the save is refused', () => {
      fillValid();
      component.AddEdit();
      http.expectOne(APIPaths.addEditDoctorAvaibality).flush({ success: false, message: 'Overlap', data: null });

      expect(fire).toHaveBeenCalledTimes(1);
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Overlap' }));
      expect(dialogRef.close).not.toHaveBeenCalled();
      expect(component.loading()).toBeFalse();
    });

    it('Cancel and the close icon close the dialog without a result', () => {
      component.closeClick();
      expect(dialogRef.close).toHaveBeenCalledWith();
    });
  });

  describe('editing', () => {
    const record = {
      availabilityId: 'a-9',
      doctorId: 'd-2',
      doctorName: 'Dr B',
      dayId: 4,
      dayName: 'Thursday',
      appointmentDurationMinutes: 25,
      doctorTimeSlots: [
        { startTime: '08:00', endTime: '10:00' },
        { startTime: '14:00', endTime: '16:15' },
      ],
      createdAt: '',
      status: 1,
    };

    beforeEach(async () => {
      await setup({ id: 'a-9' });
      const req = http.expectOne(byIdUrl);
      expect(req.request.params.get('Id')).toBe('a-9');
      req.flush({ success: true, message: '', data: record });
      flushDoctors();
    });

    it('fills the form from the loaded availability', () => {
      expect(component.editMode()).toBeTrue();
      expect(component.doctorAvailabilityForm.getRawValue()).toEqual({
        doctorId: 'd-2',
        appointmentDurationMinutes: 25,
        dayIds: [4],
        doctorTimeSlots: record.doctorTimeSlots,
      });
      expect(fixture.nativeElement.querySelectorAll('input[type="time"]').length).toBe(4);
      expect(saveButton().textContent).toContain('Update');
      expect(saveButton().disabled).toBeFalse();
    });

    it('ticks only the saved day and locks the day checkboxes', () => {
      const boxes = Array.from<HTMLInputElement>(fixture.nativeElement.querySelectorAll('input[type="checkbox"]'));
      expect(boxes.filter((b) => b.checked).length).toBe(1);
      expect(boxes[4].checked).toBeTrue();
      expect(boxes.every((b) => b.disabled)).toBeTrue();
    });

    it('posts the edited record together with its id', () => {
      component.slotControls()[1].controls.endTime.setValue('17:00');
      component.AddEdit();
      const req = http.expectOne(APIPaths.addEditDoctorAvaibality);
      expect(req.request.body).toEqual({
        id: 'a-9',
        doctorId: 'd-2',
        appointmentDurationMinutes: 25,
        dayIds: [4],
        doctorTimeSlots: [
          { startTime: '08:00', endTime: '10:00' },
          { startTime: '14:00', endTime: '17:00' },
        ],
      });
      req.flush({ success: true, message: 'Updated', data: null });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });
  });

  it('shows the not-found error and leaves the form empty when the record cannot be loaded', async () => {
    await setup({ id: 'gone' });
    http.expectOne(byIdUrl).flush({ success: false, message: 'Not found', data: null });
    flushDoctors();
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Not found' }));
    expect(component.editMode()).toBeFalse();
    expect(component.doctorAvailabilityForm.getRawValue().doctorId).toBeNull();
  });

  it('shows the server error text when loading the record fails', async () => {
    await setup({ id: 'a-9' });
    http.expectOne(byIdUrl).flush('x', { status: 500, statusText: 'Server Error' });
    flushDoctors();
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: ResultMessages.serverError }));
    expect(component.loading()).toBeFalse();
  });
});

