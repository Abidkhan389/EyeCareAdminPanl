import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { notifyOutcome } from 'src/app/core/api/api-operators';
import { ApiClient } from 'src/app/core/api/api-client';
import { ApiResponse, ListData } from 'src/app/core/api/api-response';
import { environment } from 'src/environments/environment';
import {
  PatientCheckupDetail,
  PatientCheckupHistory,
  PatientCheckupListRequest,
  PatientCheckupRow,
  PatientCheckupStatusRequest,
  SavePatientDescriptionRequest,
} from '../models/patient-checkup-description.models';

const HISTORY_URL = `${environment.baseUrl}PatientCheckUpHistory/`;

/** Endpoints used by the prescription (patient checkup description) screens. */
export const PatientCheckupPaths = {
  getAll: `${HISTORY_URL}getAllByProc`,
  activeInActive: `${HISTORY_URL}ActiveInActive`,
  getById: `${HISTORY_URL}GetPatientDescriptionById`,
  getByIdForHistory: `${HISTORY_URL}GetPatientDescriptionByIdForShowHistroy`,
  add: `${environment.baseUrl}Patient/AddPatientDescription`,
} as const;

@Injectable({ providedIn: 'root' })
export class PatientCheckUpDescriptionService {
  private readonly api = inject(ApiClient);

  /** One page of prescriptions (server paging and sorting). */
  getAllByProc(request: PatientCheckupListRequest): Observable<ApiResponse<ListData<PatientCheckupRow>>> {
    return this.api.post<ListData<PatientCheckupRow>>(PatientCheckupPaths.getAll, request);
  }

  /** Switches a prescription on or off; the server's message is shown as a success or error popup. */
  activeInActive(request: PatientCheckupStatusRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(PatientCheckupPaths.activeInActive, request).pipe(notifyOutcome());
  }

  /** A prescription for editing. No popup on failure. */
  getPatientDescriptionById(prescriptionId: string): Observable<ApiResponse<PatientCheckupDetail>> {
    return this.api.post<PatientCheckupDetail>(PatientCheckupPaths.getById, { id: prescriptionId });
  }

  /** A prescription with the patient's details and medicine names, for the view page and the print preview. */
  getPatientDescriptionByIdForShowHistory(prescriptionId: string): Observable<ApiResponse<PatientCheckupHistory>> {
    return this.api.post<PatientCheckupHistory>(PatientCheckupPaths.getByIdForHistory, { id: prescriptionId });
  }

  /** Creates or updates a prescription; the server's message is shown as a success or error popup. */
  addPatientDescription(request: SavePatientDescriptionRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(PatientCheckupPaths.add, request).pipe(notifyOutcome());
  }
}
