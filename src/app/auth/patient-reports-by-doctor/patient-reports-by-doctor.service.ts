import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { APIPaths } from 'src/app/_common/constant';
import { ApiClient } from 'src/app/core/api/api-client';
import { ApiResponse } from 'src/app/core/api/api-response';
import { CheckedPatientReportRequest, DoctorPatientReport } from './models/patient-reports-by-doctor.models';

/** Typed replacement of the old `PatientCheckUpHistryReportsService` for the report dialog. */
@Injectable({ providedIn: 'root' })
export class PatientReportsByDoctorService {
  private readonly api = inject(ApiClient);

  /** Patients checked up per doctor between two dates. No popup of its own (the dialog decides). */
  getCheckedPatientHistoryByDoctorReport(
    request: CheckedPatientReportRequest,
  ): Observable<ApiResponse<DoctorPatientReport[]>> {
    return this.api.post<DoctorPatientReport[]>(APIPaths.GetCheckedPatientHistoryByDoctorReport, request);
  }
}
