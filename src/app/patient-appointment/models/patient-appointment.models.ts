import { Table } from 'src/app/interfaces/ITable';

/** One row of the appointments list (`Patient/GetAllByProc`, backend `VM_Patient`). */
export interface PatientAppointmentRow {
  serialNo: number;
  patientId: string;
  doctorId: string;
  firstName: string;
  lastName: string;
  gender: string;
  doctorName: string;
  /** ISO date-time of the appointment. */
  appointmentTime: string;
  patientPhoneNumber: string;
  doctorPhoneNumber?: string;
  city: string;
  bloodType?: string;
  cnic: string;
  /** 1 = active, 0 = inactive. */
  status: number;
  /** 0 = waiting in the queue, anything else = already checked. */
  checkUpStatus: number;
  maritalStatus?: string;
  timeSlot: string | null;
}

/** Paging/sorting plus the advanced-search fields the list endpoint accepts. */
export interface PatientAppointmentListRequest extends Table {
  firstName: string | null;
  lastName: string | null;
  city: string | null;
  cnic: string | null;
  mobileNumber: string | null;
  /** ISO date-time (local time written with a trailing Z), or null for "any date". */
  appoitmentDate: string | null;
}

/** Body of `Patient/ActiveInActive`. */
export interface PatientStatusRequest {
  id: string;
  status: 0 | 1;
}

export interface DoctorSlot {
  /** e.g. "09:30 AM" */
  doctorTime: string;
}

/** The slots a doctor offers on one weekday (`VM_DoctorTimeSlotsPerDay`). */
export interface DoctorTimeSlotsPerDay {
  dayId: number;
  doctorId: string;
  doctorSlots: DoctorSlot[];
}

/** Body of `Patient/GetDoctorAppointmentsSlotsOfDay`. */
export interface DoctorSlotsRequest {
  dayId: number;
  doctorId: string;
  /** ISO date-time. */
  appointmentDate: string;
}

/** `Patient/GetPatientById` (backend `VM_PatientById`). */
export interface PatientAppointmentDetail {
  patientId: string;
  firstName: string;
  lastName: string;
  doctorName?: string | null;
  gender: string;
  doctorId: string;
  appoitmentDate: string;
  age: number;
  patientCheckUpDayId: number | null;
  phoneNumber: string;
  city: string;
  bloodType: string | null;
  timeSlot: string;
  cnic: string;
  maritalStatus: string | null;
  doctorFee: number | null;
  vM_DoctorTimeSlotsPerDay?: DoctorTimeSlotsPerDay | null;
}

/** Body of `Patient/AddEditPatient` (backend `AddEditPatientCommand`). The CNIC is sent with dashes. */
export interface SavePatientAppointmentRequest {
  /** Only present when editing. */
  patientId?: string;
  firstName: string;
  lastName: string;
  gender: string | null;
  doctorId: string | null;
  doctorFee: number | null;
  age: number | string;
  appoitmentDate: string;
  timeSlot: string | null;
  phoneNumber: string;
  cnic: string;
  city: string;
  bloodType: string | null;
  maritalStatus: string | null;
  /** Weekday number (0 = Sunday) of the appointment date. */
  patientCheckUpDayId: number | null;
}

/** Body of `Patient/PatientDiscount` (backend `PatientDiscount`). */
export interface PatientDiscountRequest {
  discountFee: number | null;
  patientId?: string;
  doctorId?: string;
}

/** Data handed to the add/edit appointment dialog. */
export interface AddEditPatientAppointmentDialogData {
  /** Set when editing an existing appointment. */
  patientId?: string;
}

/** Data handed to the discount dialog. */
export interface PatientDiscountDialogData {
  patientId: string;
  doctorId: string;
  firstName: string;
  lastName: string;
}
