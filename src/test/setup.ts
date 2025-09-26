// test/setup.ts
import { beforeAll, afterAll, beforeEach } from "vitest";
import { prisma } from "@/database.js";

beforeAll(async () => {
  await prisma.$connect();
  await prisma.userProfile.deleteMany();
});

afterAll(async () => {
  await prisma.userProfile.deleteMany();
  await prisma.$disconnect();
});


beforeEach(async () => {
  
});



