-- AlterTable
ALTER TABLE "Contact" ADD COLUMN     "guests" INTEGER,
ADD COLUMN     "newsId" TEXT;

-- AlterTable
ALTER TABLE "News" ADD COLUMN     "registrationCapacity" INTEGER;

-- CreateIndex
CREATE INDEX "Contact_newsId_idx" ON "Contact"("newsId");

-- AddForeignKey
ALTER TABLE "Contact" ADD CONSTRAINT "Contact_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES "News"("id") ON DELETE SET NULL ON UPDATE CASCADE;
