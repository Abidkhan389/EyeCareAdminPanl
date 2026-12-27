/** Body of `reports/GetCheckedPatientHistoryByDoctorReport`; dates are `yyyy-MM-dd`. */
export interface CheckedPatientReportRequest {
  fromDate: string | null;
  toDate: string | null;
}

export interface ReportDoctor {
  doctorId: string;
  doctorFirstName: string;
  doctorLastName: string;
  doctorCnic: string;
  doctorMobile: string;
}

export interface ReportPatient {
  patientId: string;
  patientFirstName: string;
  patientLastName: string;
  patientCnic: string;
  patientCity: string;
  patientMobile: string;
  timeSlot: string;
  docterDiscountFee: number;
  appointmentDate: string;
  prescriptionId: string;
}

/** One block of the report: a doctor and the patients he or she checked in the period. */
export interface DoctorPatientReport {
  doctor: ReportDoctor;
  totalPatients: number;
  patients: ReportPatient[];
}
