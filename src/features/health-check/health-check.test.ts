import request from 'supertest';
import { describe, expect, test } from 'vitest';

import { buildApp } from '@/app.js';

describe('站点健康检查', () => {
  test('should check health status successfully', async () => {
    const app = buildApp();

    const actual = await request(app).get('/api/v1/health-check').expect(200);
    const expected = {
      timestamp: expect.any(Number),
      uptime: expect.any(Number),
    };
    expect(actual.body).toEqual({
      code: 200,
      data: expected,
      message: 'OK',
    });
  });
});