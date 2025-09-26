export interface ApiResponse<T = any> {
  code: number;       // 业务状态码
  message: string;    // 提示信息
  data?: T | null;           // 返回数据
}

export function success<T>(data: T, message = "OK"): ApiResponse<T> {
  return { code: 200, message, data };
}

export function error<T>(code: number, message: string, data?: T): ApiResponse<T> {
  return { code, message, data: data || null };
};
