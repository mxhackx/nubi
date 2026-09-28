-- AlterTable
ALTER TABLE "MenuItem" ADD COLUMN     "ingredients" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "note" TEXT,
ADD COLUMN     "preparation" TEXT,
ALTER COLUMN "price" DROP NOT NULL;

-- AlterTable
ALTER TABLE "MenuSection" ADD COLUMN     "intro" TEXT;
