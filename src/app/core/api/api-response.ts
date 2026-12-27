/**
 * What every backend endpoint answers with: `{ success, message, data }`, plus `totalCount`
 * on some paged list endpoints. Business failures come back as HTTP 200 with `success: false`;
 * validation and auth failures are real 4xx responses (handled by the HTTP interceptor).
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  totalCount?: number;
}

/** `data` of the paged list endpoints: one page of rows and the total number of matches. */
export interface ListData<T> {
  totalCount: number;
  dataList: T[];
}
