// prisma/seed.js
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = bcrypt.hashSync("Telefon1", 10);

  // KUN admin-brugeren
  await prisma.user.upsert({
    where: { email: "admin@hunvaelger.dk" },
    update: {
      name: "Admin",
      password: passwordHash,
      role: "ADMIN",
    },
    create: {
      email: "admin@hunvaelger.dk",
      name: "Admin",
      password: passwordHash,
      role: "ADMIN",
    },
  });

  console.log("✅ Seed færdig: Admin-bruger oprettet");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
