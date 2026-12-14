// Khớp backend/pkg/response.BaseResponse: các module category, product… bọc dữ liệu trong "response".
export type ApiResponse<T> = {
  status: number;
  message: string;
  response: T;
};
