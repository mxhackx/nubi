-- DropIndex
DROP INDEX IF EXISTS "Reservation_fedapayTransactionId_key";

-- AlterTable
ALTER TABLE "Reservation" DROP COLUMN IF EXISTS "fedapayTransactionId";
