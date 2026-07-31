-- AlterTable
ALTER TABLE "books" ADD COLUMN     "completed_at" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "books_completed_at_idx" ON "books"("completed_at");
