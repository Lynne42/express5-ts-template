export const ERROR_CODES = {
  USER_NOT_FOUND: 4004, // 未找到用户
  INVALID_PASSWORD: 4005, // 密码错误
  USER_ALREADY_EXISTS: 4006, // 用户已存在
  UNAUTHORIZED: 4003, // 未授权
  TOKEN_EXPIRED: 4010, // 令牌已过期
  INTERNAL_SERVER_ERROR: 500, // 内部服务器错误
  PRISMA_ERROR: 6000, // Prisma错误
  VALIDATION_ERROR: 400, // 校验错误
  DUPLICATE_RESOURCE: 409, // 资源冲突
} as const;

export const ResponsesConf = {
  200: {
    description: "OK",
  },
  400: {
    description: '参数问题',
  },
  401: {
    description: '鉴权错误',
  },
  404: {
    description: '未找到',
  },
  409: {
    description: "数据已存在",
  },
  500: {
    description: "内部错误",
  },
}

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export class ApiError extends Error {
  code: ErrorCode;
  httpStatus: number;
  constructor(code: ErrorCode, message: string, httpStatus = 400) {
    super(message);
    this.code = code;
    this.httpStatus = httpStatus;
  }
}



