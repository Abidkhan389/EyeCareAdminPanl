import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiClient } from '../../../core/api/api-client';
import { ApiResponse } from '../../../core/api/api-response';
import { SessionService } from '../../../core/session/session.service';
import {
  CurrentWeekAndMonthCount,
  DashboardRequest,
  LastTwoWeekPatientCount,
  PatientFeeCount,
  PreviousDayPatients,
  YearlySeries,
} from '../../models/dashboard.models';

/** The numbers behind the home-page dashboard cards and charts, for the signed-in user. */
@Injectable({ providedIn: 'root' })
export class WelcomeService {
  private readonly api = inject(ApiClient);
  private readonly session = inject(SessionService);

  private readonly apiUrl = 'api/Welcome';

  getCurrentWeekAndMonthCount(): Observable<ApiResponse<CurrentWeekAndMonthCount>> {
    return this.api.post<CurrentWeekAndMonthCount>(`${this.apiUrl}/CurrentWeekMonthWeekPatientCount`, this.request());
  }

  allPatientWithFeeCount(): Observable<ApiResponse<PatientFeeCount>> {
    return this.api.post<PatientFeeCount>(`${this.apiUrl}/AllPatientWithFeeCount`, this.request());
  }

  lastWeekPatientWithFeeSum(): Observable<ApiResponse<PatientFeeCount>> {
    return this.api.post<PatientFeeCount>(`${this.apiUrl}/LastWeekPatientFeeSum`, this.request());
  }

  allPatientRevenueYearlyWise(): Observable<ApiResponse<YearlySeries[]>> {
    return this.api.post<YearlySeries[]>(`${this.apiUrl}/AllPatientYearlyWiseCount`, this.request());
  }

  lastTwoWeekPatientCount(): Observable<ApiResponse<LastTwoWeekPatientCount>> {
    return this.api.post<LastTwoWeekPatientCount>(`${this.apiUrl}/LastTwoWeekWeekPatientCount`, this.request());
  }

  previousDayPatientsRecord(): Observable<ApiResponse<PreviousDayPatients>> {
    return this.api.post<PreviousDayPatients>(`${this.apiUrl}/PreviousDayPatientsRecord`, this.request());
  }

  private request(): DashboardRequest {
    const user = this.session.read();
    return { logInUserId: user.id, logInUserRole: user.roles.toString() };
  }
}
