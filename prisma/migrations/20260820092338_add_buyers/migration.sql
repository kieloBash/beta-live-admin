CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateTable
CREATE TABLE "Buyer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Buyer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BuyerTag" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BuyerTag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BuyerTagAssignment" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BuyerTagAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BuyerTag_name_key" ON "BuyerTag"("name");

-- CreateIndex
CREATE UNIQUE INDEX "BuyerTagAssignment_buyerId_tagId_key" ON "BuyerTagAssignment"("buyerId", "tagId");

-- AddForeignKey
ALTER TABLE "BuyerTagAssignment" ADD CONSTRAINT "BuyerTagAssignment_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "Buyer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BuyerTagAssignment" ADD CONSTRAINT "BuyerTagAssignment_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "BuyerTag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
