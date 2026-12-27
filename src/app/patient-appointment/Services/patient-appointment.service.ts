import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { IcheckupStatus } from 'src/app/_common/_interfaces/doctor/IcheckupStatus';
import { IdoctorDto } from 'src/app/_common/_interfaces/doctor/IdoctorDto';
import { APIPaths } from 'src/app/_common/constant';
import { notifyFailure, notifyOutcome } from 'src/app/core/api/api-operators';
import { ApiClient } from 'src/app/core/api/api-client';
import { ApiResponse, ListData } from 'src/app/core/api/api-response';
import { environment } from 'src/environments/environment';
import {
  DoctorSlotsRequest,
  DoctorTimeSlotsPerDay,
  PatientAppointmentDetail,
  PatientAppointmentListRequest,
  PatientAppointmentRow,
  PatientDiscountRequest,
  PatientStatusRequest,
  SavePatientAppointmentRequest,
} from '../models/patient-appointment.models';

const PATIENT_URL = `${environment.baseUrl}Patient/`;

/** Endpoints of the `Patient` controller used by the appointment screens. */
export const PatientAppointmentPaths = {
  getAll: `${PATIENT_URL}GetAllByProc`,
  activeInActive: `${PATIENT_URL}ActiveInActive`,
  getById: `${PATIENT_URL}GetPatientById`,
  addEdit: `${PATIENT_URL}AddEditPatient`,
  discount: `${PATIENT_URL}PatientDiscount`,
  doctorSlots: `${PATIENT_URL}GetDoctorAppointmentsSlotsOfDay`,
} as const;

@Injectable({ providedIn: 'root' })
export class PatientAppointmentService {
  private readonly api = inject(ApiClient);

  /** One page of appointments (server paging and sorting). */
  getAllPatientAppointment(
    request: PatientAppointmentListRequest,
  ): Observable<ApiResponse<ListData<PatientAppointmentRow>>> {
    return this.api.post<ListData<PatientAppointmentRow>>(PatientAppointmentPaths.getAll, request);
  }

  /** Every doctor (also used by the doctor availability and holiday dialogs). No popup of its own. */
  getAllDoctors(): Observable<ApiResponse<IdoctorDto[]>> {
    return this.api.get<IdoctorDto[]>(APIPaths.getAllDoctors);
  }

  /** Switches an appointment on or off; the server's message is shown as a success or error popup. */
  patientAppointmentStatus(request: PatientStatusRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(PatientAppointmentPaths.activeInActive, request).pipe(notifyOutcome());
  }

  /** One appointment with the doctor's slots for its day. No popup on failure (callers decide). */
  getPatientAppointmentById(patientId: string): Observable<ApiResponse<PatientAppointmentDetail>> {
    const params = new HttpParams().set('PatientId', patientId);
    return this.api.get<PatientAppointmentDetail>(PatientAppointmentPaths.getById, params);
  }

  /** Creates or updates an appointment; the server's message is shown as a success or error popup. */
  addEditPatientAppointment(request: SavePatientAppointmentRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(PatientAppointmentPaths.addEdit, request).pipe(notifyOutcome());
  }

  /** Saves a fee discount; the server's message is shown as a success or error popup. */
  addEditPatientDiscount(request: PatientDiscountRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(PatientAppointmentPaths.discount, request).pipe(notifyOutcome());
  }

  /** Free slots of a doctor on a day. No popup on failure (the dialog shows an info popup). */
  getDoctorAppointmentsSlotsOfDay(request: DoctorSlotsRequest): Observable<ApiResponse<DoctorTimeSlotsPerDay>> {
    return this.api.post<DoctorTimeSlotsPerDay>(PatientAppointmentPaths.doctorSlots, request);
  }

  /** Marks the patient as checked up; a failure is shown in an error popup. */
  updatePatientAppointmentStatus(request: IcheckupStatus): Observable<ApiResponse<null>> {
    return this.api.post<null>(APIPaths.updatePatientAppointmentStatus, request).pipe(notifyFailure());
  }
}
