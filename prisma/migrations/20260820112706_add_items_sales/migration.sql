-- CreateEnum
CREATE TYPE "Platform" AS ENUM ('SHOPEE', 'TIKTOK', 'FACEBOOK', 'OTHER');

-- CreateEnum
CREATE TYPE "ItemStatus" AS ENUM ('PENDING', 'COMPLETED', 'SOLD_CONFIRMED', 'JOYJOY', 'RETURNED_TO_SELLER');

-- CreateEnum
CREATE TYPE "PaymentType" AS ENUM ('COD', 'PREPAID');

-- CreateTable
CREATE TABLE "Item" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "platform" "Platform" NOT NULL,
    "status" "ItemStatus" NOT NULL DEFAULT 'PENDING',
    "photoUrl" TEXT,
    "shiftClaimId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sale" (
    "id" TEXT NOT NULL,
    "shiftClaimId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "totalAmount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "freebieCount" INTEGER NOT NULL DEFAULT 0,
    "manualFreebieBonus" INTEGER NOT NULL DEFAULT 0,
    "isVoided" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Sale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SaleItem" (
    "id" TEXT NOT NULL,
    "saleId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "priceAtSale" DECIMAL(10,2) NOT NULL,
    "paymentType" "PaymentType" NOT NULL DEFAULT 'COD',
    "discountAmount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SaleItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppliedBundle" (
    "id" TEXT NOT NULL,
    "saleId" TEXT NOT NULL,
    "bundlePriceId" TEXT NOT NULL,
    "bundleTotal" DECIMAL(10,2) NOT NULL,
    "pfDiscount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AppliedBundle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppliedBundleItem" (
    "id" TEXT NOT NULL,
    "appliedBundleId" TEXT NOT NULL,
    "saleItemId" TEXT NOT NULL,

    CONSTRAINT "AppliedBundleItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Sale_shiftClaimId_buyerId_key" ON "Sale"("shiftClaimId", "buyerId");

-- CreateIndex
CREATE UNIQUE INDEX "SaleItem_itemId_key" ON "SaleItem"("itemId");

-- CreateIndex
CREATE UNIQUE INDEX "AppliedBundleItem_saleItemId_key" ON "AppliedBundleItem"("saleItemId");

-- AddForeignKey
ALTER TABLE "Item" ADD CONSTRAINT "Item_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Item" ADD CONSTRAINT "Item_shiftClaimId_fkey" FOREIGN KEY ("shiftClaimId") REFERENCES "ShiftClaim"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_shiftClaimId_fkey" FOREIGN KEY ("shiftClaimId") REFERENCES "ShiftClaim"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "Buyer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SaleItem" ADD CONSTRAINT "SaleItem_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SaleItem" ADD CONSTRAINT "SaleItem_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppliedBundle" ADD CONSTRAINT "AppliedBundle_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppliedBundle" ADD CONSTRAINT "AppliedBundle_bundlePriceId_fkey" FOREIGN KEY ("bundlePriceId") REFERENCES "BundlePrice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppliedBundleItem" ADD CONSTRAINT "AppliedBundleItem_appliedBundleId_fkey" FOREIGN KEY ("appliedBundleId") REFERENCES "AppliedBundle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppliedBundleItem" ADD CONSTRAINT "AppliedBundleItem_saleItemId_fkey" FOREIGN KEY ("saleItemId") REFERENCES "SaleItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
