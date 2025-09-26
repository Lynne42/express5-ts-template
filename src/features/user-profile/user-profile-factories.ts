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
  email = faker.internet.email().toLowerCase(),
  name = faker.person.fullName(),
  updatedAt = faker.date.recent({ days: 10 }),
  createdAt = faker.date.past({ years: 3, refDate: updatedAt }),
  password = faker.string.alphanumeric({ length: 10 }),
} = {}) => ({ id, email, name, createdAt, updatedAt, password });


/**
 * @description: 批量生成用户数据
 * @param {number} count
 * @return {*}
 */
export const createManyPopulatedUserProfiles = (count: number) =>
  Array.from({ length: count }, () => createPopulatedUserProfile());
