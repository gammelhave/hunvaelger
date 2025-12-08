// prisma/seed.js

require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASS;

  if (!email || !password) {
    console.error("❌ ADMIN_USER og ADMIN_PASS mangler i .env");
    process.exit(1);
  }

  console.log("🔐 Opretter admin-bruger hvis den ikke findes…");

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {}, // gør intet hvis brugeren findes
    create: {
      email,
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  console.log("✅ Admin oprettet:", admin.email);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("🌱 Seed færdig!");
  })
  .catch(async (err) => {
    console.error("❌ Seed-fejl:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
