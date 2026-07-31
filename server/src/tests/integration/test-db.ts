import { prisma } from "../../config/prisma.js";

export async function cleanTestDatabase() {
  const databaseUrl =
    process.env.DATABASE_URL ?? "";

  if (
    !databaseUrl.includes(
      "library_management_test"
    )
  ) {
    throw new Error(
      "Integration tests must use library_management_test."
    );
  }

  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
}

export async function disconnectTestDatabase() {
  await prisma.$disconnect();
}