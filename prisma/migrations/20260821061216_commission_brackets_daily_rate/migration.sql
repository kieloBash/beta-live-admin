-- AlterTable
ALTER TABLE "Sale" ADD COLUMN     "bracketCashBonus" DECIMAL(10,2);

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "dailyRate" DECIMAL(10,2);

-- CreateTable
CREATE TABLE "CommissionBracket" (
    "id" TEXT NOT NULL,
    "loAmount" DECIMAL(10,2) NOT NULL,
    "hiAmount" DECIMAL(10,2),
    "rate" DECIMAL(5,4) NOT NULL,
    "cashBonus" DECIMAL(10,2) NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommissionBracket_pkey" PRIMARY KEY ("id")
);
