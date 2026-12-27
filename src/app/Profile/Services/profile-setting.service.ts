import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiClient } from '../../core/api/api-client';
import { notifyOutcome } from '../../core/api/api-operators';
import { ApiResponse } from '../../core/api/api-response';
import { UserProfile, UserProfileRequest } from '../models/user-profile.models';

const administratorUrl = environment.baseUrl + 'Administrator';

/** The `Administrator` endpoints behind the profile settings page. */
@Injectable({ providedIn: 'root' })
export class ProfileSettingService {
  private readonly api = inject(ApiClient);

  /** The profile of one user; a failure answer is left to the caller (the page just stays empty). */
  GetUserProfileByEmailAndId(model: UserProfileRequest): Observable<ApiResponse<UserProfile>> {
    return this.api.post<UserProfile>(`${administratorUrl}/GetUserProfileByEmailAndId`, model);
  }

  /** Saves the profile (multipart form: fields, optional `File`); shows the server's message as a success or an error popup. */
  UpdateUserProfile(model: FormData): Observable<ApiResponse<UserProfile | null>> {
    return this.api.post<UserProfile | null>(`${administratorUrl}/UpdateUserProfile`, model).pipe(notifyOutcome());
  }
}
