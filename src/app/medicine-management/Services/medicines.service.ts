import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { APIPaths } from '../../_common/constant';
import { IdoctorDto } from '../../_common/_interfaces/doctor/IdoctorDto';
import { ApiClient } from '../../core/api/api-client';
import { notifyFailure, notifyOutcome } from '../../core/api/api-operators';
import { ApiResponse } from '../../core/api/api-response';
import {
  DoctorMedicineMapping,
  DoctorMedicineOption,
  DoctorMedicinePotency,
  DoctorMedicinePotencyRequest,
  DoctorMedicineRequest,
  SaveDoctorMedicineRequest,
} from '../models/doctor-medicine.models';
import {
  MedicineDetail,
  MedicineListData,
  MedicineListRequest,
  MedicinePotencyOption,
  MedicineStatusRequest,
  MedicineTypeOption,
  SaveMedicineRequest,
} from '../models/medicine.models';

/**
 * Medicine API. A `success: false` answer is shown in an error popup by the methods that always
 * did so; callers read `response.success` / `response.data` for everything else.
 */
@Injectable({ providedIn: 'root' })
export class MedicinesService {
  private readonly api = inject(ApiClient);

  getAllMedicines(model: MedicineListRequest): Observable<ApiResponse<MedicineListData>> {
    return this.api.post<MedicineListData>(APIPaths.getAllMedicines, model).pipe(notifyFailure());
  }

  /** No popup here: the list component shows its own success/error message. */
  updateMedicinesStatus(model: MedicineStatusRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(APIPaths.updateMedicinesStatus, model);
  }

  getMedicineById(id: string): Observable<ApiResponse<MedicineDetail>> {
    const params = new HttpParams().set('Id', id);
    return this.api.get<MedicineDetail>(APIPaths.GetMedicineById, params).pipe(notifyFailure());
  }

  /** Success and failure are both shown in a popup. */
  addEditMedicines(model: SaveMedicineRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(APIPaths.AddEditmedicine, model).pipe(notifyOutcome());
  }

  getAllDoctors(): Observable<ApiResponse<IdoctorDto[]>> {
    return this.api.get<IdoctorDto[]>(APIPaths.getAllDoctors).pipe(notifyFailure());
  }

  getAllMedicineTypes(): Observable<ApiResponse<MedicineTypeOption[]>> {
    return this.api.get<MedicineTypeOption[]>(APIPaths.getMedicineTypesList).pipe(notifyFailure());
  }

  getAllDoctorMedicine(model: DoctorMedicineRequest): Observable<ApiResponse<DoctorMedicineOption[]>> {
    return this.api.post<DoctorMedicineOption[]>(APIPaths.getAllDoctorMedicine, model).pipe(notifyFailure());
  }

  getPotencyListByType(medicineTypeId: string): Observable<ApiResponse<MedicinePotencyOption[]>> {
    const params = new HttpParams().set('Id', medicineTypeId);
    return this.api
      .get<MedicinePotencyOption[]>(APIPaths.getMedicinePotencyByMedicineTypeId, params)
      .pipe(notifyFailure());
  }

  GetDoctorMedicinePotencyById(model: DoctorMedicinePotencyRequest): Observable<ApiResponse<DoctorMedicinePotency[]>> {
    return this.api
      .post<DoctorMedicinePotency[]>(APIPaths.getDoctorMedicinePotencyById, model)
      .pipe(notifyFailure());
  }

  /** Success and failure are both shown in a popup. */
  addEditDoctorMedicines(model: SaveDoctorMedicineRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(APIPaths.createDoctorMedicineMapping, model).pipe(notifyOutcome());
  }

  getDoctorMedicineMapping(medicineId: string): Observable<ApiResponse<DoctorMedicineMapping>> {
    const params = new HttpParams().set('medicineId', medicineId);
    return this.api
      .get<DoctorMedicineMapping>(APIPaths.getDoctorMedicineMappingList, params)
      .pipe(notifyFailure());
  }
}
