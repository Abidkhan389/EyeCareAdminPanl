import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { APIPaths } from 'src/app/_common/constant';
import { ApiClient } from 'src/app/core/api/api-client';
import { notifyFailure, notifyOutcome } from 'src/app/core/api/api-operators';
import { ApiResponse, ListData } from 'src/app/core/api/api-response';
import {
  AddEditDoctorHolidayRequest,
  DoctorHoliday,
  DoctorHolidayByIdRequest,
  DoctorHolidayDetail,
  DoctorHolidayListRequest,
  DoctorHolidayRange,
  DoctorHolidayStatusRequest,
  DoctorHolidaysByDoctorRequest,
} from '../models/doctor-holiday.model';

@Injectable({ providedIn: 'root' })
export class DoctorHolidayService {
  private readonly api = inject(ApiClient);

  /** One page of holidays; a failure answer is shown in an error popup. */
  getAllByProcDoctorHolidays(request: DoctorHolidayListRequest): Observable<ApiResponse<ListData<DoctorHoliday>>> {
    return this.api
      .post<ListData<DoctorHoliday>>(APIPaths.getAllByProcDoctorHolidays, request)
      .pipe(notifyFailure());
  }

  /** Switches a holiday on or off. The caller shows the popups (it also reverts the toggle). */
  activeInActive(request: DoctorHolidayStatusRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(APIPaths.activeInActive, request);
  }

  /** One holiday for editing; a failure answer is shown in an error popup. */
  getByIdDoctorHoliday(request: DoctorHolidayByIdRequest): Observable<ApiResponse<DoctorHolidayDetail>> {
    return this.api.post<DoctorHolidayDetail>(APIPaths.getByIdDoctorHoliday, request).pipe(notifyFailure());
  }

  /** The active holiday ranges of one doctor (used by the patient appointment form). */
  getDoctorHolidayByDoctorIdForPatientAppointment(
    request: DoctorHolidaysByDoctorRequest,
  ): Observable<ApiResponse<DoctorHolidayRange[]>> {
    return this.api
      .post<DoctorHolidayRange[]>(APIPaths.getDoctorHolidayByDoctorIdForPatientAppointment, request)
      .pipe(notifyFailure());
  }

  /** Creates or updates; the server's message is shown in a success or an error popup. */
  addEditDoctorHoliday(request: AddEditDoctorHolidayRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(APIPaths.addEditDoctorHoliday, request).pipe(notifyOutcome());
  }
}
