# 启动数据库服务
```sh
docker compose up -d  # 启动容器
docker compose down   # 停止容器运行
docker compose down -v # 停止容器同时删除卷内容(会清空原始数据)
```

# 使用pgAdmin在客户端查看数据库
pgAdmin，这其实就是一个官方提供的 PostgreSQL Web 管理界面

根据docker-compose.yml 中的配置，启动客户端： http://localhost:8080， 输入配置中的账号密码


# 开发环境
```sh
# 1. 建表/改表，保证数据库和 schema 一致
pnpm run prisma:push

# 2. 初始化种子数据
pnpm run prisma:seed

# 3. 启动开发
pnpm run dev

```

# 测试环境（CI 或本地跑 vitest）
```sh
# 1. 清空 & 准备数据库
pnpm run prisma:wipe:test   # 可选，重置数据库

# 2. 设置测试数据库结构
pnpm run prisma:push:test

# 3. 启动测试
pnpm test
```

# 生产部署
```sh
pnpm run prisma:deploy
```

# 单元测试
```sh
# 1. 清空 & 准备数据库
pnpm run prisma:wipe:test   # 可选，重置数据库

# 2. 设置测试数据库结构
pnpm run prisma:push:test

# 3. 初始化种子数据（如果需要,当前项目不需要）
pnpm run prisma:seed:test

# 运行单元测试
pnpm test
```