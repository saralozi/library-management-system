/*
  Warnings:

  - You are about to drop the column `completed_at` on the `books` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "books_completed_at_idx";

-- AlterTable
ALTER TABLE "books" DROP COLUMN "completed_at";
