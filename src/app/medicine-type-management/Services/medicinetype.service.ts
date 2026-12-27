import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { APIPaths } from '../../_common/constant';
import { ApiClient } from '../../core/api/api-client';
import { notifyFailure, notifyOutcome } from '../../core/api/api-operators';
import { ApiResponse, ListData } from '../../core/api/api-response';
import {
  AddEditMedicineTypeRequest,
  MedicineTypeDetail,
  MedicineTypeListRequest,
  MedicineTypeRow,
  MedicineTypeStatusRequest,
} from '../models/medicine-type.models';

@Injectable({ providedIn: 'root' })
export class MedicinetypeService {
  private readonly api = inject(ApiClient);

  /** One page of medicine types (server paging, sorting and search). A failure answer is shown in a popup. */
  getAllMedicineType(model: MedicineTypeListRequest): Observable<ApiResponse<ListData<MedicineTypeRow>>> {
    return this.api.post<ListData<MedicineTypeRow>>(APIPaths.getAllMedicineType, model).pipe(notifyFailure());
  }

  /** Switches a medicine type on or off; shows the server's message as a success or an error popup. */
  updateMedicineTypeStatus(model: MedicineTypeStatusRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(APIPaths.updateMedicineTypeStatus, model).pipe(notifyOutcome());
  }

  /** One medicine type with its potencies. A failure answer is shown in a popup. */
  getMedicineTypeById(id: string): Observable<ApiResponse<MedicineTypeDetail>> {
    const params = new HttpParams().set('Id', id);
    return this.api.get<MedicineTypeDetail>(APIPaths.getMedicineTypeById, params).pipe(notifyFailure());
  }

  /** Creates or updates a medicine type; shows the server's message as a success or an error popup. */
  addEditMedicineType(model: AddEditMedicineTypeRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(APIPaths.addEditmedicineType, model).pipe(notifyOutcome());
  }
}


