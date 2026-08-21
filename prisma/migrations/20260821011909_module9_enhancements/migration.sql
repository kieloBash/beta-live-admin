-- CreateEnum
CREATE TYPE "ExpenseType" AS ENUM ('PLATFORM_FEE', 'SHIPPING', 'OTHER');

-- AlterTable
ALTER TABLE "Buyer" ADD COLUMN     "isBlocked" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "notes" TEXT;

-- AlterTable
ALTER TABLE "Sale" ADD COLUMN     "commissionAmount" DECIMAL(10,2),
ADD COLUMN     "commissionRate" DECIMAL(5,4);

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "commissionRate" DECIMAL(5,4);

-- CreateTable
CREATE TABLE "SaleExpense" (
    "id" TEXT NOT NULL,
    "saleId" TEXT NOT NULL,
    "type" "ExpenseType" NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SaleExpense_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "SaleExpense" ADD CONSTRAINT "SaleExpense_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE CASCADE ON UPDATE CASCADE;
