import { Table } from 'src/app/interfaces/ITable';

/** One row of the prescriptions list (`PatientCheckUpHistory/getAllByProc`, backend `VM_PatientCheckUpHistroyList`). */
export interface PatientCheckupRow {
  serialNo: number;
  prescriptionId: string;
  patientId: string;
  firstName: string;
  lastName: string;
  doctorId: string;
  doctorName: string;
  patientCnic: string;
  patientCity: string;
  patientPhoneNumber: string;
  plan: string;
  /** 1 = active, 0 = inactive. */
  status: number;
  appointmentDate: string;
}

/** Paging/sorting plus the advanced-search fields of the prescriptions list. */
export interface PatientCheckupListRequest extends Table {
  firstName: string | null;
  lastName: string | null;
  city: string | null;
  cnic: string | null;
  phoneNumber: string | null;
  /** `yyyy-MM-dd` or null. */
  appoitmentDate: string | null;
}

/** Body of `PatientCheckUpHistory/ActiveInActive`. */
export interface PatientCheckupStatusRequest {
  /** The prescription id. */
  id: string;
  status: 0 | 1;
}

/** Body of the two "by id" endpoints. */
export interface PrescriptionIdRequest {
  id: string;
}

/** A prescribed medicine as the server answers it (`VM_PrescriptionMedicine`). */
export interface PrescriptionMedicine {
  id: string | null;
  medicineId: string;
  potencyId: string;
  morning: boolean | null;
  afternoon: boolean | null;
  evening: boolean | null;
  night: boolean | null;
  repeatEveryHours: boolean | null;
  repeatEveryTwoHours: boolean | null;
  durationInDays: number | null;
}

/** The same with the readable names (`VM_PrescriptionMedicineForView`). */
export interface PrescriptionMedicineView extends PrescriptionMedicine {
  medicineName: string;
  potency: string;
}

/** The eye examination fields shared by the edit and the view answers. */
export interface EyeExamination {
  leftVision: string | null;
  rightVision: string | null;
  leftMG: string | null;
  rightMG: string | null;
  leftEOM: string | null;
  rightEOM: string | null;
  leftOrtho: string | null;
  rightOrtho: string | null;
  leftTension: string | null;
  rightTension: string | null;
  leftAntSegment: string | null;
  rightAntSegment: string | null;
  leftDisc: string | null;
  rightDisc: string | null;
  leftMacula: string | null;
  rightMacula: string | null;
  leftPeriphery: string | null;
  rightPeriphery: string | null;
}

/** `PatientCheckUpHistory/GetPatientDescriptionById` (backend `VM_PatientCheckHistroyById`). */
export interface PatientCheckupDetail extends EyeExamination {
  prescriptionId: string | null;
  patientId: string;
  doctorId: string;
  status: number;
  complaint: string | null;
  diagnosis: string | null;
  plan: string | null;
  createdAt: string;
  medicine: PrescriptionMedicine[];
}

/** `PatientCheckUpHistory/GetPatientDescriptionByIdForShowHistroy` (backend `VM_GetByIdForHistoryShow_OfPateintById`). */
export interface PatientCheckupHistory extends EyeExamination {
  prescriptionId: string | null;
  patientId: string;
  doctorId: string;
  status: number;
  complaint: string | null;
  diagnosis: string | null;
  plan: string | null;
  createdAt: string;
  firstName: string;
  lastName: string;
  city: string;
  cnic: string;
  phoneNumber: string;
  age: number;
  trackingNumber: string | null;
  medicine: PrescriptionMedicineView[];
}

/** A medicine row of the prescription form as it is sent (backend `MedicineOptions`). */
export interface SavePrescriptionMedicine {
  id: string | null;
  medicineId: string | null;
  potencyId: string | null;
  durationInDays: number | null;
  morning: boolean;
  afternoon: boolean;
  evening: boolean;
  night: boolean;
  repeatEveryHours: boolean;
  repeatEveryTwoHours: boolean;
}

/** Body of `Patient/AddPatientDescription` (backend `AddPatientDescriptionCommand`). */
export interface SavePatientDescriptionRequest {
  /** Present when editing: the prescription id. */
  id?: string;
  patientId: string;
  doctorId: string;
  complaintOf: string | null;
  diagnosis: string | null;
  plan: string | null;
  leftVision: string | null;
  rightVision: string | null;
  leftMG: string | null;
  rightMG: string | null;
  leftEOM: string | null;
  rightEom: string | null;
  leftOrtho: string | null;
  rightOrtho: string | null;
  leftTension: string | null;
  rightTension: string | null;
  leftAntSegment: string | null;
  rightAntSegment: string | null;
  leftDisc: string | null;
  rightDisc: string | null;
  leftMacula: string | null;
  rightMacula: string | null;
  leftPeriphery: string | null;
  rightPeriphery: string | null;
  medicine: SavePrescriptionMedicine[];
}

/** Data handed to the prescription dialog: a waiting patient (new) or a saved prescription (edit). */
export interface PatientCheckupDialogData {
  patient?: { patientId: string; doctorId: string };
  prescriptionObj?: Pick<PatientCheckupRow, 'prescriptionId' | 'patientId' | 'doctorId'>;
  IsReadOnly?: boolean;
}

/** A medicine a doctor can prescribe (an item of the doctor-medicine list the form reads). */
export interface DoctorMedicineOption {
  medicineId: string;
  medicineName: string;
}

/** A potency of one medicine. */
export interface MedicinePotencyOption {
  potencyId: string;
  potency: string;
}
