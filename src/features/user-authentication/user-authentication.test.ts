import request from 'supertest';
import { describe, expect, test } from 'vitest';
import { createPopulatedUserProfile } from '../user-profile/user-profile-factories.js';

import { buildApp } from '@/app.js';


describe('登录', () => {
  test('should login successfully', async () => {
    const app = buildApp();
    const _ = createPopulatedUserProfile();
    const user = await request(app).post('/api/v1/users/create').send({
      email: _.email,
      password: _.password,
      name: _.name,
    });

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: _.email,
        password: _.password,
      }).expect(200)

    const expected = {
      access_token: expect.any(String),
      refresh_token: expect.any(String),
    };

    expect(res.body.code).toEqual(200)
    // expect(res.body.data).toContain(expected)


    // 清理数据
    await request(app)
      .delete(`/api/v1/users/delete/${user.body.data.id}`)
      .expect(200);
  });

  test('should fail if request body is missing or invalid', async () => {
    const app = buildApp();
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        password: 'password1234',
      }).expect(400)

    expect(res.body?.message).toEqual('Bad Parameter Validate');

  });

  test('should fail if email is incorrect', async () => {
    const app = buildApp();
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'test999@example.com',
        password: 'wrongpassword',
      }).expect(404)

    expect(res.body?.message).toEqual('User not found');

  });

  test('should fail if password is incorrect', async () => {
    const app = buildApp();
    const _ = createPopulatedUserProfile();
    const user = await request(app).post('/api/v1/users/create').send({
      email: _.email,
      password: _.password,
      name: _.name,
    });

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: _.email,
        password: 'wrongpassword',
      }).expect(404)

    expect(res.body?.message).toEqual('Invalid password');

    // 清理数据
    await request(app)
      .delete(`/api/v1/users/delete/${user.body.data.id}`)
      .expect(200);
  });
});

describe('注册', () => {
  test('should register a user successfully', async () => {
    const app = buildApp();
    const _ = createPopulatedUserProfile();
    const actual = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: _.email,
        password: _.password,
      })
      .expect(200);

    const expected = {
      code: 200,
      message: 'OK',
      data: {
        access_token: expect.any(String),
        refresh_token: expect.any(String),
      },
    };
    expect(actual.body.code).toEqual(expected.code);

    // 清理数据
    await request(app)
      .delete(`/api/v1/users/delete/${actual.body.data.id}`)
      .expect(200);
  });

  test('should fail if request body is missing or invalid', async () => {
    const app = buildApp();
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        password: 'password1234',
      }).expect(400)

    expect(res.body?.message).toEqual('Bad Parameter Validate');
  });

  test('should fail if email is already registered', async () => {
    const app = buildApp();
    const _ = createPopulatedUserProfile();
    const user = await request(app).post('/api/v1/users/create').send({
      email: _.email,
      password: _.password,
      name: _.name,
    });

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: _.email,
        password: _.password,
      }).expect(409)

    expect(res.body?.message).toEqual('User already exists');

    // 清理数据
    await request(app)
      .delete(`/api/v1/users/delete/${user.body.data.id}`)
      .expect(200);
  });
});


describe('刷新token', () => {
  test('should refresh token successfully', async () => {
    const app = buildApp();
    const _ = createPopulatedUserProfile();
    const loginResponse = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: _.email,
        password: _.password,
      });

    const actual = await request(app)
      .post('/api/v1/auth/refresh-token')
      .send({
        refresh_token: loginResponse.body.data.refresh_token,
      })
      .expect(200);
    const expected = {
      code: 200,
      data: {
        accessToken: expect.any(String),
      },
      message: 'OK',
    };
    expect(actual.body).toEqual(expected);

    // 清理数据
    await request(app)
      .delete(`/api/v1/users/delete/${loginResponse.body.data.id}`)
      .expect(200);
  });

  test('should fail if refresh token is invalid', async () => {
    const app = buildApp();
    const res = await request(app)
      .post('/api/v1/auth/refresh-token')
      .send({
        refresh_token: 'jdkajdashjf',
      }).expect(403)

    expect(res.body).toEqual({
      code: 4010,
      message: 'Refresh token is invalid or expired',
      data: null,
    });
  });
});


