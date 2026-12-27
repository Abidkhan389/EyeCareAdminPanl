/** Body of every dashboard query: who is asking (the API filters by doctor or shows everything). */
export interface DashboardRequest {
  logInUserId: string;
  /** The user's roles, comma separated (as stored in the session). */
  logInUserRole: string;
}

/** `Welcome/CurrentWeekMonthWeekPatientCount` */
export interface CurrentWeekAndMonthCount {
  currentWeekPatientCount: number;
  currentMonthPatientCount: number;
}

/** `Welcome/AllPatientWithFeeCount` and `Welcome/LastWeekPatientFeeSum` */
export interface PatientFeeCount {
  patientCount: number;
  patientFeeCount: number;
}

/** `Welcome/LastTwoWeekWeekPatientCount` */
export interface LastTwoWeekPatientCount {
  lastWeekPatientCount: number;
  secondLastWeekPatientCount: number;
}

/** `Welcome/AllPatientYearlyWiseCount`: one series per year, twelve monthly values each. */
export interface YearlySeries {
  name: string;
  data: number[];
}

/** `Welcome/PreviousDayPatientsRecord` */
export interface PreviousDayPatients {
  previousDayPatientChecked: number;
  previousDayPatientUnChecked: number;
  previousDayPatientTotal: number;
}
