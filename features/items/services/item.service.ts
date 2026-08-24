// features/items/services/item.service.ts

import { ItemStatus } from "@/app/generated/prisma/client"
import { checkAndAutoTagBuyer } from "@/features/buyers/services/auto-tag.service"
import type {
    AddBundleInput,
    AddItemInput,
    BulkUpdateItemStatusInput,
    ReAddItemInput,
    UpdateItemStatusInput,
} from "@/features/items/schemas/items.schema"
import prisma from "@/lib/prisma"

const ITEM_SELECT = {
    id: true,
    name: true,
    categoryId: true,
    category: { select: { id: true, name: true } },
    platform: true,
    status: true,
    photoUrl: true,
    notes: true,
    shiftClaimId: true,
    shiftClaim: {
        select: {
            id: true,
            seller: { select: { id: true, name: true, username: true } },
            shift: { select: { date: true, shiftType: true } },
        },
    },
    saleItems: {
        select: {
            id: true,
            saleId: true,
            itemId: true,
            priceAtSale: true,
            paymentType: true,
            discountAmount: true,
            sale: {
                select: {
                    buyer: { select: { id: true, name: true } },
                },
            },
            appliedBundleItem: {
                select: {
                    id: true,
                    appliedBundleId: true,
                    appliedBundle: {
                        select: {
                            id: true,
                            bundleTotal: true,
                            pfDiscount: true,
                            bundlePrice: {
                                select: { componentPrices: true },
                            },
                        },
                    },
                },
            },
            createdAt: true,
        },
        take: 1,
    },
    createdAt: true,
    updatedAt: true,
}

/**
 * Recalculates Sale totals and snapshots commission from seller rate.
 */
export async function recalculateSaleTotals(saleId: string) {
    const sale = await prisma.sale.findUnique({
        where: { id: saleId },
        include: {
            saleItems: { include: { appliedBundleItem: true } },
            appliedBundles: true,
        },
    })

    if (!sale) throw new Error("Sale not found")

    const bundleTotal = sale.appliedBundles.reduce(
        (sum, b) => sum + Number(b.bundleTotal), 0
    )

    const bundledSaleItemIds = new Set(
        sale.saleItems
            .filter((si) => si.appliedBundleItem !== null)
            .map((si) => si.id)
    )

    const unbundledTotal = sale.saleItems
        .filter((si) => !bundledSaleItemIds.has(si.id))
        .reduce(
            (sum, si) => sum + Number(si.priceAtSale) - Number(si.discountAmount), 0
        )

    // Read freebie threshold from settings
    const { getSettings } = await import("@/features/settings/services/setting.service")
    const settings = await getSettings()
    const freebieThreshold = settings.freebie_threshold

    const totalAmount = bundleTotal + unbundledTotal
    const freebieCount = Math.floor(totalAmount / freebieThreshold) + sale.manualFreebieBonus

    // Snapshot commission from seller rate
    const shiftClaim = await prisma.shiftClaim.findUnique({
        where: { id: sale.shiftClaimId },
        include: { seller: { select: { commissionRate: true } } },
    })
    const commissionRate = shiftClaim?.seller.commissionRate
        ? Number(shiftClaim.seller.commissionRate)
        : null
    const commissionAmount = commissionRate !== null ? totalAmount * commissionRate : null

    await prisma.sale.update({
        where: { id: saleId },
        data: { totalAmount, freebieCount, commissionRate, commissionAmount },
    })

    return { totalAmount, freebieCount }
}

export async function getOrCreateOpenSaleForBuyer(shiftClaimId: string, buyerId: string) {
    const existing = await prisma.sale.findFirst({
        where: { shiftClaimId, buyerId, isVoided: false },
    })
    if (existing) return existing
    return prisma.sale.create({ data: { shiftClaimId, buyerId } })
}

export async function getItems(params?: {
    shiftClaimId?: string
    sellerId?: string
    status?: string
    search?: string
    buyerSearch?: string
}) {
    const where: Record<string, unknown> = {}

    if (params?.shiftClaimId) where.shiftClaimId = params.shiftClaimId
    if (params?.status) where.status = params.status
    if (params?.sellerId) where.shiftClaim = { sellerId: params.sellerId }
    if (params?.search) {
        where.OR = [
            { name: { contains: params.search, mode: "insensitive" } },
            { category: { name: { contains: params.search, mode: "insensitive" } } },
        ]
    }

    if (params?.buyerSearch && params.buyerSearch.trim().length > 0) {
        const buyerResults = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM "Buyer"
      WHERE similarity(name, ${params.buyerSearch}) > 0.1
         OR name ILIKE ${"%" + params.buyerSearch + "%"}
      ORDER BY similarity(name, ${params.buyerSearch}) DESC
      LIMIT 50
    `
        const buyerIds = buyerResults.map((b) => b.id)
        where.saleItems = { some: { sale: { buyerId: { in: buyerIds } } } }
    }

    return prisma.item.findMany({
        where,
        select: ITEM_SELECT,
        orderBy: { createdAt: "desc" },
    })
}

export async function getItemById(id: string) {
    const item = await prisma.item.findUnique({ where: { id }, select: ITEM_SELECT })
    if (!item) throw new Error("Item not found")
    return item
}

export async function addItem(input: AddItemInput) {
    const shiftClaim = await prisma.shiftClaim.findUnique({ where: { id: input.shiftClaimId } })
    if (!shiftClaim) throw new Error("Shift claim not found")

    // Check if buyer is blocked
    const buyer = await prisma.buyer.findUnique({ where: { id: input.buyerId } })
    if (!buyer) throw new Error("Buyer not found")

    const category = await prisma.category.findUnique({ where: { id: input.categoryId } })
    if (!category) throw new Error("Category not found")

    const sale = await getOrCreateOpenSaleForBuyer(input.shiftClaimId, input.buyerId)

    const item = await prisma.item.create({
        data: {
            name: category.name,
            categoryId: input.categoryId,
            platform: input.platform,
            status: ItemStatus.COMPLETED,
            shiftClaimId: input.shiftClaimId,
            notes: input.notes ?? null,
        },
        select: ITEM_SELECT,
    })

    await prisma.saleItem.create({
        data: {
            saleId: sale.id,
            itemId: item.id,
            priceAtSale: input.price,
            paymentType: input.paymentType,
            discountAmount: input.paymentType === "PREPAID" ? input.discountAmount : 0,
        },
    })

    await recalculateSaleTotals(sale.id)

    // Auto-tag frequent buyer
    await checkAndAutoTagBuyer(input.buyerId)

    return prisma.item.findUnique({ where: { id: item.id }, select: ITEM_SELECT })
}

export async function addBundle(input: AddBundleInput) {
    const shiftClaim = await prisma.shiftClaim.findUnique({ where: { id: input.shiftClaimId } })
    if (!shiftClaim) throw new Error("Shift claim not found")

    const bundlePrice = await prisma.bundlePrice.findUnique({ where: { id: input.bundlePriceId } })
    if (!bundlePrice) throw new Error("Bundle price not found")

    if (input.categoryIds.length !== bundlePrice.componentPrices.length) {
        throw new Error(`Bundle requires ${bundlePrice.componentPrices.length} categories`)
    }

    const sale = await getOrCreateOpenSaleForBuyer(input.shiftClaimId, input.buyerId)
    const saleItemIds: string[] = []

    for (let i = 0; i < input.categoryIds.length; i++) {
        const category = await prisma.category.findUnique({ where: { id: input.categoryIds[i] } })
        if (!category) throw new Error(`Category not found: ${input.categoryIds[i]}`)

        const item = await prisma.item.create({
            data: {
                name: category.name,
                categoryId: input.categoryIds[i],
                platform: input.platform,
                status: ItemStatus.COMPLETED,
                shiftClaimId: input.shiftClaimId,
            },
        })

        const saleItem = await prisma.saleItem.create({
            data: {
                saleId: sale.id,
                itemId: item.id,
                priceAtSale: Number(bundlePrice.componentPrices[i]),
                paymentType: input.paymentType,
                discountAmount: 0,
            },
        })

        saleItemIds.push(saleItem.id)
    }

    const appliedBundle = await prisma.appliedBundle.create({
        data: {
            saleId: sale.id,
            bundlePriceId: input.bundlePriceId,
            bundleTotal:
                input.paymentType === "PREPAID"
                    ? Number(bundlePrice.bundleTotal) - input.pfDiscount
                    : Number(bundlePrice.bundleTotal),
            pfDiscount: input.paymentType === "PREPAID" ? input.pfDiscount : 0,
        },
    })

    for (const saleItemId of saleItemIds) {
        await prisma.appliedBundleItem.create({
            data: { appliedBundleId: appliedBundle.id, saleItemId },
        })
    }

    await recalculateSaleTotals(sale.id)

    await checkAndAutoTagBuyer(input.buyerId)

    return sale
}

export async function updateItemStatus(id: string, input: UpdateItemStatusInput) {
    const item = await prisma.item.findUnique({ where: { id } })
    if (!item) throw new Error("Item not found")
    return prisma.item.update({ where: { id }, data: { status: input.status }, select: ITEM_SELECT })
}

export async function bulkUpdateItemStatus(input: BulkUpdateItemStatusInput) {
    const results: { id: string; success: boolean; error?: string }[] = []
    for (const itemId of input.itemIds) {
        try {
            await prisma.item.update({ where: { id: itemId }, data: { status: input.status } })
            results.push({ id: itemId, success: true })
        } catch {
            results.push({ id: itemId, success: false, error: "Item not found" })
        }
    }
    return results
}

export async function reAddItem(itemId: string, input: ReAddItemInput) {
    const item = await prisma.item.findUnique({ where: { id: itemId } })
    if (!item) throw new Error("Item not found")

    if (item.status !== ItemStatus.JOYJOY && item.status !== ItemStatus.RETURNED_TO_SELLER) {
        throw new Error("Only JoyJoy or Returned items can be re-added")
    }

    const sale = await getOrCreateOpenSaleForBuyer(input.shiftClaimId, input.buyerId)

    await prisma.item.update({
        where: { id: itemId },
        data: { status: ItemStatus.COMPLETED, shiftClaimId: input.shiftClaimId, platform: input.platform },
    })

    const prevSaleItem = await prisma.saleItem.findFirst({ where: { itemId } })

    await prisma.saleItem.create({
        data: {
            saleId: sale.id,
            itemId,
            priceAtSale: Number(prevSaleItem?.priceAtSale ?? 0),
            paymentType: input.paymentType,
            discountAmount: input.paymentType === "PREPAID" ? input.discountAmount : 0,
        },
    })

    await recalculateSaleTotals(sale.id)

    return prisma.item.findUnique({ where: { id: itemId }, select: ITEM_SELECT })
}