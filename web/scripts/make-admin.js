/* eslint-disable no-console */
const { PrismaClient } = require("@prisma/client");

async function main() {
  const email = String(process.env.ADMIN_EMAIL ?? "")
    .trim()
    .toLowerCase();
  if (!email) {
    console.error("ADMIN_EMAIL 환경변수가 필요합니다. 예: ADMIN_EMAIL=me@example.com");
    process.exit(1);
  }

  const prisma = new PrismaClient();
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.error("해당 이메일 유저를 찾지 못했습니다:", email);
      process.exit(1);
    }
    await prisma.user.update({ where: { id: user.id }, data: { isAdmin: true } });
    console.log("OK: isAdmin=true", { id: user.id, email: user.email });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

