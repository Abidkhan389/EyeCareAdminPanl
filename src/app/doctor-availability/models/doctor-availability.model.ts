import { Table } from 'src/app/interfaces/ITable';

/** One time window of a doctor's day; both ends are 24-hour `HH:mm` (what `<input type="time">` gives). */
export interface DoctorTimeSlot {
  startTime: string;
  endTime: string;
}

/** A row of the availability list and the record returned for one availability (`VM_DoctorAvailabilites`). */
export interface DoctorAvailability {
  availabilityId: string;
  doctorId: string;
  doctorName: string;
  dayId: number;
  dayName: string;
  doctorTimeSlots: DoctorTimeSlot[];
  appointmentDurationMinutes: number;
  createdAt: string;
  /** 1 = active, 0 = inactive. */
  status: number;
  /** Only filled by the list endpoint. */
  serialNo?: number;
  totalCount?: number;
}

/** Body of `DoctorAvailability/GetAllByProc`: the table paging plus the day filter. */
export interface DoctorAvailabilityListRequest extends Table {
  dayId?: number | null;
}

/** Body of `DoctorAvailability/ActiveInActive`. */
export interface DoctorAvailabilityStatusRequest {
  id: string;
  status: 0 | 1;
}

/**
 * Body of `DoctorAvailability/AddEditDoctorAvaibality`. Without `id` the backend upserts one record
 * per (doctor, day) in `dayIds`; with `id` it updates that record.
 */
export interface AddEditDoctorAvailabilityRequest {
  id?: string;
  doctorId: string;
  appointmentDurationMinutes: number;
  dayIds: number[];
  doctorTimeSlots: DoctorTimeSlot[];
}
