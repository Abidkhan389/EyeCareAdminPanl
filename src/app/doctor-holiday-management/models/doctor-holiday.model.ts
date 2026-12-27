import { Table } from 'src/app/interfaces/ITable';

/** A row of the holiday list (`VM_GetDoctorHolidayList`). */
export interface DoctorHoliday {
  doctorHolidayId: string;
  doctorId: string;
  firstName: string;
  lastName: string;
  fromDate: string;
  toDate: string;
  /** One weekday name per day of the holiday, e.g. `['Monday', 'Tuesday']`. */
  dayName: string[];
  reason: string;
  /** 1 = active, 0 = inactive. */
  status: number;
  serialNo?: number;
  totalCount?: number;
}

/** The record loaded to edit one holiday (`VM_GetByIdDoctorHoliday`). */
export interface DoctorHolidayDetail {
  doctorHolidayId: string;
  doctorId: string;
  fromDate: string;
  toDate: string;
  reason: string;
}

/** A holiday's date range, as used when booking an appointment. */
export interface DoctorHolidayRange {
  fromDate: string;
  toDate: string;
}

/** Body of `DoctorHoliday/GetAllByProc`: the table paging plus the search filters. */
export interface DoctorHolidayListRequest extends Table {
  firstName?: string | null;
  lastName?: string | null;
  fromDate?: string | Date | null;
  toDate?: string | Date | null;
}

/** Body of `DoctorHoliday/ActiveInActive`. */
export interface DoctorHolidayStatusRequest {
  id: string;
  status: 0 | 1;
}

/** Body of `DoctorHoliday/GetByIdDoctorHoliday`. */
export interface DoctorHolidayByIdRequest {
  doctorHolidayId: string;
}

/** Body of `DoctorHoliday/GetDoctorHolidayByDoctorIdForPatientAppointment`. */
export interface DoctorHolidaysByDoctorRequest {
  DoctorId: string;
}

/** Body of `DoctorHoliday/AddEditDoctorHoliday`; with `doctorHolidayId` it updates that holiday. */
export interface AddEditDoctorHolidayRequest {
  doctorHolidayId?: string;
  doctorId: string;
  fromDate: string;
  toDate: string;
  reason: string;
}

