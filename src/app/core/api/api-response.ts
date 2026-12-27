/**
 * What every backend endpoint answers with: `{ success, message, data }`, plus `totalCount`
 * on the paged list endpoints. Business failures come back as HTTP 200 with `success: false`;
 * validation and auth failures are real 4xx responses (handled by the HTTP interceptor).
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  totalCount?: number;
}

/** A page of rows as the list endpoints return it. */
export interface PagedResult<T> {
  rows: T[];
  totalCount: number;
}
