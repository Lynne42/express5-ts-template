// prisma/seed.ts
import { prisma } from '@/database.js';
import { hashPassword } from '@/features/user-authentication/user-authentication-helpers.js'


async function main() {
  await prisma.userProfile.create({
    data: { 
        email: 'admin@qq.com', 
        name: 'admin', 
        password: await hashPassword('admin123456') 
    },
  });
}
main().finally(() => prisma.$disconnect());
