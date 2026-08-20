// features/sales/services/sale.service.ts

import { ItemStatus } from "@/app/generated/prisma/client"
import { recalculateSaleTotals } from "@/features/items/services/item.service"
import type { UpdateSaleInput } from "@/features/sales/schemas/sales.schema"
import prisma from "@/lib/prisma"

const SALE_SELECT = {
    id: true,
    shiftClaimId: true,
    buyerId: true,
    totalAmount: true,
    freebieCount: true,
    manualFreebieBonus: true,
    isVoided: true,
    buyer: { select: { id: true, name: true } },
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
            createdAt: true,
        },
    },
    appliedBundles: {
        select: {
            id: true,
            saleId: true,
            bundlePriceId: true,
            bundleTotal: true,
            pfDiscount: true,
            bundlePrice: {
                select: {
                    id: true,
                    componentPrices: true,
                },
            },
            items: {
                select: {
                    id: true,
                    saleItemId: true,
                    saleItem: {
                        select: {
                            id: true,
                            saleId: true,
                            itemId: true,
                            priceAtSale: true,
                            paymentType: true,
                            discountAmount: true,
                            createdAt: true,
                        },
                    },
                },
            },
            createdAt: true,
        },
    },
    createdAt: true,
    updatedAt: true,
} as const

export async function getSales(params?: {
    shiftClaimId?: string
    sellerId?: string
    buyerId?: string
}) {
    const where: Record<string, unknown> = { isVoided: false }

    if (params?.shiftClaimId) where.shiftClaimId = params.shiftClaimId
    if (params?.buyerId) where.buyerId = params.buyerId
    if (params?.sellerId) {
        where.shiftClaim = { sellerId: params.sellerId }
    }

    return prisma.sale.findMany({
        where,
        select: SALE_SELECT,
        orderBy: { createdAt: "desc" },
    })
}

export async function getSaleById(id: string) {
    const sale = await prisma.sale.findUnique({
        where: { id },
        select: SALE_SELECT,
    })
    if (!sale) throw new Error("Sale not found")
    return sale
}

export async function updateSale(id: string, input: UpdateSaleInput) {
    const sale = await prisma.sale.findUnique({ where: { id } })
    if (!sale) throw new Error("Sale not found")
    if (sale.isVoided) throw new Error("Cannot update a voided sale")

    await prisma.sale.update({
        where: { id },
        data: {
            ...(input.manualFreebieBonus !== undefined && {
                manualFreebieBonus: input.manualFreebieBonus,
            }),
        },
    })

    await recalculateSaleTotals(id)

    return prisma.sale.findUnique({ where: { id }, select: SALE_SELECT })
}

export async function voidSale(id: string) {
    const sale = await prisma.sale.findUnique({
        where: { id },
        include: { saleItems: true },
    })
    if (!sale) throw new Error("Sale not found")
    if (sale.isVoided) throw new Error("Sale is already voided")

    // Reset all items back to PENDING
    const itemIds = sale.saleItems.map((si) => si.itemId)
    await prisma.item.updateMany({
        where: { id: { in: itemIds } },
        data: { status: ItemStatus.PENDING },
    })

    return prisma.sale.update({
        where: { id },
        data: { isVoided: true },
        select: SALE_SELECT,
    })
}

export async function getBuyerSales(buyerId: string) {
    return prisma.sale.findMany({
        where: { buyerId, isVoided: false },
        select: SALE_SELECT,
        orderBy: { createdAt: "desc" },
    })
}