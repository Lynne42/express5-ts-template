import type { Request, Response } from 'express';
import { success } from '@/utils/response.js';

export async function healthCheckHandler(request: Request, response: Response) {
  const body = {
    timestamp: Date.now(),
    uptime: process.uptime(),
  };
  return response.status(200).json(success(body));
}