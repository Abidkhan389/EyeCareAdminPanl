import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Helpers } from '../../_common/_helper/app_helper';
import { ApiResponse } from './api-response';

type QueryParams = HttpParams | Record<string, string | number | boolean>;

/**
 * Thin, typed wrapper over HttpClient for the clinic API. Services use it by composition
 * (`private readonly api = inject(ApiClient)`), so each call states what it returns:
 * `this.api.post<Medicine[]>(url, body)` is an `Observable<ApiResponse<Medicine[]>>`.
 */
@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);

  /** POST; string fields of the body are trimmed first (same rule the old ApiService applied). */
  post<T>(url: string, body?: unknown): Observable<ApiResponse<T>> {
    return this.http.post<ApiResponse<T>>(url, body ? Helpers.trimObject(body) : body);
  }

  get<T>(url: string, params?: QueryParams): Observable<ApiResponse<T>> {
    return this.http.get<ApiResponse<T>>(url, params ? { params } : undefined);
  }
}
