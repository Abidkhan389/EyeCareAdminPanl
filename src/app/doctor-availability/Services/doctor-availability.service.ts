import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { APIPaths } from 'src/app/_common/constant';
import { ApiClient } from 'src/app/core/api/api-client';
import { notifyFailure, notifyOutcome } from 'src/app/core/api/api-operators';
import { ApiResponse, ListData } from 'src/app/core/api/api-response';
import {
  AddEditDoctorAvailabilityRequest,
  DoctorAvailability,
  DoctorAvailabilityListRequest,
  DoctorAvailabilityStatusRequest,
} from '../models/doctor-availability.model';

@Injectable({ providedIn: 'root' })
export class DoctorAvailabilityService {
  private readonly api = inject(ApiClient);

  /** One page of availabilities; a failure answer is shown in an error popup. */
  getAllByProc(request: DoctorAvailabilityListRequest): Observable<ApiResponse<ListData<DoctorAvailability>>> {
    return this.api
      .post<ListData<DoctorAvailability>>(APIPaths.getAllDoctorAvailability, request)
      .pipe(notifyFailure());
  }

  /** Switches an availability on or off. The caller shows the popups (it also reverts the toggle). */
  activeInActive(request: DoctorAvailabilityStatusRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(APIPaths.DoctorAvaailabilityActiveInActive, request);
  }

  /** One availability; a failure answer is shown in an error popup. */
  getById(id: string): Observable<ApiResponse<DoctorAvailability>> {
    const params = new HttpParams().set('Id', id);
    return this.api.get<DoctorAvailability>(APIPaths.getByIdDoctorAvaibality, params).pipe(notifyFailure());
  }

  /** Creates or updates; the server's message is shown in a success or an error popup. */
  addEdit(request: AddEditDoctorAvailabilityRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(APIPaths.addEditDoctorAvaibality, request).pipe(notifyOutcome());
  }
}
