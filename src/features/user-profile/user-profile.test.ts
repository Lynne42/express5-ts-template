import request from 'supertest';
import { describe, expect, should, test } from 'vitest';

import { buildApp } from '@/app.js';
import { ERROR_CODES } from '@/utils/api-error.js';
import { 
  createPopulatedUserProfile,
  createManyPopulatedUserProfiles,
} from './user-profile-factories.js';

describe('创建 - 用户', () => {
  // 正常情况
  test('should create user successfully', async () => {
    const app = buildApp();
    const _ = createPopulatedUserProfile();
    const actual = await request(app)
      .post('/api/v1/users/create')
      .send({
        email: _.email,
        name: _.name,
        password: _.password,
      })
      .expect(200);

    const expected = {
      id: expect.any(String),
      email: _.email,
      name: _.name,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
      password: expect.any(String),
    };
    expect(actual.body).toEqual({
      code: 200,
      data: expected,
      message: 'OK',
    });

    // 清理数据
    await request(app)
      .delete(`/api/v1/users/delete/${actual.body.data.id}`)
      .expect(200);
  });

  // 边界条件-参数异常
  test('should fail if request body parameter is invalid or missing', async () => {
    const app = buildApp();
    const res = await request(app)
      .post('/api/v1/users/create')
      .send({
        email: 'example.com',
        password: 'mypassword123',
      })

    expect(res.status).toBe(400);
    expect(res.body?.message).toEqual('Bad Parameter Validate');

  });

  // 业务逻辑 - 数据重复
  test('should fail if email already exists', async () => {
    const app = buildApp();
    const _ = createPopulatedUserProfile();
    // 前置准备条件，先插入一条数据(这里不能依赖其他test的执行结果，因为test可能会死并行的或者跳过的)
    const user = await request(app)
    .post('/api/v1/users/create')
    .send({
      email: _.email,
      name: _.name,
      password: _.password
    });

    // 真正的测试点，插入相同的数据，验证插入失败
    const res = await request(app).post('/api/v1/users/create').send({
      email: _.email,
      name: _.name,
      password: _.password
    }).expect(409);

    expect(res.body).toEqual(expect.objectContaining({
        code: ERROR_CODES.DUPLICATE_RESOURCE,
        message: 'Resource already exists',
    }));

    // 清理数据
    await request(app)
      .delete(`/api/v1/users/delete/${user.body.data.id}`)
      .expect(200);
  });
});


describe('查询 - 根据id获取用户信息', () => {
  // 正常情况
  test('should get user info by id successfully', async () => {
    const app = buildApp();
    const _ = createPopulatedUserProfile();
    // 前置准备条件，先插入一条数据
    const user = await request(app).post('/api/v1/users/create').send({
      email: _.email,
      name: _.name,
      password: _.password
    });

    // 真正的测试点，获取刚插入的数据
    const res = await request(app)
      .get(`/api/v1/users/${user.body.data.id}`)
      .expect(200);

    const expected = {
      id: user.body.data.id,
      email: _.email,
      name: _.name,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
      password: expect.any(String),
    };
    expect(res.body).toEqual({
      code: 200,
      data: expected,
      message: 'OK',
    });

    // 清理数据
    await request(app)
      .delete(`/api/v1/users/delete/${user.body.data.id}`)
      .expect(200);
  });   

});


describe('查询 - 分页搜索获取用户信息', () => {
  // 正常情况
  test('should get user list successfully', async () => {
    const app = buildApp();
    const fakerUsers = createManyPopulatedUserProfiles(50);
    // 前置准备条件，批量插入数据
    const users = await request(app).post('/api/v1/users/create-batch').send(fakerUsers);

    // 测试分页
    const res = await request(app)
      .get('/api/v1/users')
      .query({
        page: 1,
        pageSize: 10,
      })
      .expect(200);
        
    expect(res.body.data.length).toBe(10);
    
    // 清理数据
    // 不容易清理，等待afterAll清理
  });   

  test('should get user by email or name list successfully', async () => {
    const app = buildApp();
    const fakerUsers = createManyPopulatedUserProfiles(50);
    // 前置准备条件，批量插入数据
    const users = await request(app).post('/api/v1/users/create-batch').send(fakerUsers);

    // 测试分页
    const res = await request(app)
      .get('/api/v1/users')
      .query({
        page: 1,
        pageSize: 10,
        email: 'na',
        // name: 'na',
      })
      .expect(200);
        
    expect(res.body.code).toBe(200);
    
    // 清理数据
    // 暂不清理，等待afterAll清理
  });
});

describe('更新 - 根据id更新用户信息', () => {
  test("should update user info successfully", async () => {
    const app = buildApp();
    const _ = createPopulatedUserProfile();
    const user = await request(app)
      .post('/api/v1/users/create')
      .send({
        email: _.email,
        name: _.name,
        password: _.password,
      })
      .expect(200);
        
    const res = await request(app)
    .patch(`/api/v1/users/update/${user.body.data.id}`)
    .send({
      name: 'test'
    }).expect(200)

    expect(res.body).toEqual({
      code: 200,
      message: 'OK',
      data: true,
    })

    // 清理数据
    await request(app)
    .delete(`/api/v1/users/delete/${user.body.data.id}`)
    .expect(200)
  })
})
