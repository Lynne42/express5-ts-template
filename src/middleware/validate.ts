import type { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodType } from 'zod';

/**
 * 创建一个通用校验 middleware
 * @param key 'body' | 'query' | 'params'
 */
export function createValidateMiddleware(key: 'body' | 'query' | 'params') {
  return <T>(schema: ZodType<T>) => {
    return async (req: Request, res: Response, next: NextFunction) => {
      try {
        // parseAsync 返回类型已经是 T
        const result = await schema.parseAsync(req[key]);
        // 把校验后的结果覆盖原 req[key]
        req[key] = result;
        next();
      } catch (error) {
        if (error instanceof ZodError) {
          return res.status(400).json({
            message: 'Bad Validate',
            errors: error.issues.map(issue => ({
              field: issue.path.join('.'),
              message: issue.message,
            })),
          });
        }
        next(error);
      }
    };
  };
}

// 导出三个常用 middleware
export const validateBody = createValidateMiddleware('body');
export const validateQuery = createValidateMiddleware('query');
export const validateParams = createValidateMiddleware('params');
