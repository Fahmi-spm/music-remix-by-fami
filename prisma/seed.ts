import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {
      passwordHash,
      role: "OWNER",
      approved: true,
      enabled: true,
    },
    create: {
      username: "admin",
      passwordHash,
      role: "OWNER",
      approved: true,
      enabled: true,
    },
  });

  console.log("OWNER created: admin / admin123");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });