import { faker } from '@faker-js/faker';
import { createId } from '@paralleldrive/cuid2';
import type { UserProfile } from '@prisma/client';

import type { Factory } from '@/utils/types.js';

/**
 * 使用虚拟函数生成用户数据
 * Creates a user profile object with fake data.
 */
export const createPopulatedUserProfile: Factory<UserProfile> = ({
  id = createId(),
  email = faker.internet.email(),
  name = faker.person.fullName(),
  updatedAt = faker.date.recent({ days: 10 }),
  createdAt = faker.date.past({ years: 3, refDate: updatedAt }),
  password = faker.string.uuid(),
} = {}) => ({ id, email, name, createdAt, updatedAt, password });