import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiClient } from '../../core/api/api-client';
import { notifyFailure, notifyOutcome } from '../../core/api/api-operators';
import { ApiResponse, ListData } from '../../core/api/api-response';
import { environment } from '../../../environments/environment';
import {
  AddEditUserRequest,
  RoleItem,
  UserDetail,
  UserListRequest,
  UserRow,
  UserStatusRequest,
} from '../models/user.models';

const accountUrl = environment.baseUrl + 'Account';

/** The `Account` endpoints the user screens use. */
@Injectable({ providedIn: 'root' })
export class UserManagementService {
  private readonly api = inject(ApiClient);

  /** One page of users (server paging, sorting and search). A failure answer is shown in a popup. */
  getAllByProc(model: UserListRequest): Observable<ApiResponse<ListData<UserRow>>> {
    return this.api.post<ListData<UserRow>>(`${accountUrl}/GetAllByProc`, model).pipe(notifyFailure());
  }

  /** Switches a user on or off; shows the server's message as a success or an error popup. */
  userActiveInActiveStatus(model: UserStatusRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(`${accountUrl}/ActiveInactive`, model).pipe(notifyOutcome());
  }

  /** One user. A failure answer is shown in a popup. */
  getUserById(id: string): Observable<ApiResponse<UserDetail>> {
    const params = new HttpParams().set('userId', id);
    return this.api.get<UserDetail>(`${accountUrl}/GetUserById`, params).pipe(notifyFailure());
  }

  getAllRoles(): Observable<ApiResponse<RoleItem[]>> {
    return this.api.get<RoleItem[]>(`${accountUrl}/GetAllRoles`);
  }

  /** Creates or updates a user; shows the server's message as a success or an error popup. */
  addEditUser(model: AddEditUserRequest): Observable<ApiResponse<null>> {
    return this.api.post<null>(`${accountUrl}/AddEditUser`, model).pipe(notifyOutcome());
  }
}
