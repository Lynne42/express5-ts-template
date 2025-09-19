import request from 'supertest';
import { describe, expect, test } from 'vitest';

import { buildApp } from '@/app.js';

describe('/api/v1/auth/login', () => {
  test.skip('given: a POST request with user login valid data, should: return a 200 with the user login success or return a 404 with user login error', async () => {
    const app = buildApp();
    const actual = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'test3@example.com',
        password: 'password1234',
      })
      .expect(200);

    const expected = {
      access_token: expect.any(String),
      refresh_token: expect.any(String),
    };

    expect(actual.body).toEqual(expected);
  });
});

describe('/api/v1/auth/register', () => {
  test.skip('given: a POST request with user registration valid data, should: return a 200 with the user registration success or return a 409 with user already exists error', async () => {
    const app = buildApp();
    const actual = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'test4@example.com',
        password: 'password1234',
      })
      .expect(200);

    const expected = {
      message: 'Registration successful',
      data: {
        access_token: expect.any(String),
        refresh_token: expect.any(String),
      },
    };

    expect(actual.body).toEqual(expected);
  });
});



describe('/api/v1/auth/refresh-token', () => {
  test.skip('given: a POST request with valid refresh token, should: return a 200 with new access token', async () => {
    const app = buildApp();
    const actual = await request(app)
      .post('/api/v1/auth/refresh-token')
      .send({
        refresh_token: 'valid_refresh_token',
      })
      .expect(200);

    const expected = {
      message: 'Token refreshed successfully',
      data: {
        access_token: expect.any(String),
      },
    };
    expect(actual.body).toEqual(expected);
  });
});



