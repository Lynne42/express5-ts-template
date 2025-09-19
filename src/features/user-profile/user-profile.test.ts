import request from 'supertest';
import { describe, expect, test } from 'vitest';
import {
    getIsPasswordValid,
    generateAccessToken,
} from '../user-authentication/user-authentication-helpers.js';

import { buildApp } from '@/app.js';

describe('/api/v1/user', () => {
  test('given: a POST request with valid data, should: return a 200 with the created user profile', async () => {
    const app = buildApp();

    const actual = await request(app)
      .post('/api/v1/user')
      .send({
        email: 'test1@example.com',
        name: 'Test User',
        password: 'password1234',
      })
      .expect(200);

    const expected = {
      id: expect.any(String),
      email: 'test1@example.com',
      name: 'Test User',
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
      password: await getIsPasswordValid('password1234', actual.body.password) ? actual.body.password : 'invalid hashed password',
    };

    expect(actual.body).toEqual(expected);
  });
});


