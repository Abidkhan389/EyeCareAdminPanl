import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';

import { ApiClient } from '../../core/api/api-client';
import { APIPaths } from '../constant';
import { IdoctorDto } from '../_interfaces/doctor/IdoctorDto';
import { showErrorMessage } from '../messages';

/** Drop-down data shared by several screens. */
@Injectable({ providedIn: 'root' })
export class LookUpService {
  private readonly api = inject(ApiClient);

  /** Every doctor; errors (HTTP or `success: false`) are shown in a popup and answered with `[]`. */
  getAllDoctors(): Observable<IdoctorDto[]> {
    return this.api.get<IdoctorDto[]>(APIPaths.getAllDoctors).pipe(
      map((response) => {
        if (!response.success) {
          showErrorMessage(response.message || 'No doctors found');
          return [];
        }
        return response.data ?? [];
      }),
      catchError((err) => {
        showErrorMessage(err?.message || 'Failed to fetch doctors');
        return of([] as IdoctorDto[]);
      }),
    );
  }
}
