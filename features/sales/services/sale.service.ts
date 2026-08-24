// features/sales/services/sale.service.ts

import prisma from "@/lib/prisma"
import { recalculateSaleTotals } from "@/features/items/services/item.service"
import { ItemStatus } from "@/app/generated/prisma/client"
import type { UpdateSaleInput } from "@/features/sales/schemas/sales.schema"
import { manilaDayRangeUtc } from "@/lib/utils/timezone"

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
            item: {
                select: {
                    id: true,
                    name: true,
                    status: true,
                    platform: true,
                    category: { select: { name: true } },
                },
            },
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

function buildSaleWhere(params?: {
    shiftClaimId?: string
    sellerId?: string
    buyerId?: string
    dateFrom?: string
    dateTo?: string
    itemStatus?: string
}) {
    const where: Record<string, unknown> = { isVoided: false }

    if (params?.shiftClaimId) where.shiftClaimId = params.shiftClaimId
    if (params?.buyerId) where.buyerId = params.buyerId
    if (params?.sellerId) {
        where.shiftClaim = { sellerId: params.sellerId }
    }

    // Date range — filter by shift date
    if (params?.dateFrom || params?.dateTo) {
        const dateFilter: Record<string, Date> = {}
        if (params.dateFrom) {
            const [start] = manilaDayRangeUtc(new Date(params.dateFrom))
            dateFilter.gte = start
        }
        if (params.dateTo) {
            const [, end] = manilaDayRangeUtc(new Date(params.dateTo))
            dateFilter.lte = end
        }
        where.shiftClaim = {
            ...(where.shiftClaim as object ?? {}),
            shift: { date: dateFilter },
        }
    }

    // Filter by item status within the sale
    if (params?.itemStatus) {
        where.saleItems = {
            some: { item: { status: params.itemStatus } },
        }
    }

    return where
}

export async function getSales(params?: {
    shiftClaimId?: string
    sellerId?: string
    buyerId?: string
    dateFrom?: string
    dateTo?: string
    itemStatus?: string
}) {
    return prisma.sale.findMany({
        where: buildSaleWhere(params),
        select: SALE_SELECT,
        orderBy: { createdAt: "desc" },
    })
}

export async function getSalesSummary(params?: {
    sellerId?: string
    dateFrom?: string
    dateTo?: string
    itemStatus?: string
}) {
    const sales = await prisma.sale.findMany({
        where: buildSaleWhere(params),
        select: {
            totalAmount: true,
            freebieCount: true,
            saleItems: { select: { id: true } },
        },
    })

    const totalRevenue = sales.reduce((sum, s) => sum + Number(s.totalAmount), 0)
    const totalItems = sales.reduce((sum, s) => sum + s.saleItems.length, 0)
    const totalFreebies = sales.reduce((sum, s) => sum + s.freebieCount, 0)
    const totalSales = sales.length

    return { totalRevenue, totalItems, totalFreebies, totalSales }
}

export async function getTopSellers(params?: {
    dateFrom?: string
    dateTo?: string
    itemStatus?: string
}) {
    const where = buildSaleWhere(params)

    const sales = await prisma.sale.findMany({
        where,
        select: {
            totalAmount: true,
            shiftClaim: {
                select: {
                    seller: { select: { id: true, name: true, username: true } },
                },
            },
            saleItems: {
                select: {
                    id: true,
                    item: { select: { platform: true } },
                },
            },
        },
    })

    // Aggregate per seller
    const sellerMap = new Map<
        string,
        {
            id: string
            name: string
            username: string
            totalRevenue: number
            totalItems: number
            platforms: Record<string, number>
        }
    >()

    for (const sale of sales) {
        const seller = sale.shiftClaim.seller
        if (!sellerMap.has(seller.id)) {
            sellerMap.set(seller.id, {
                id: seller.id,
                name: seller.name,
                username: seller.username,
                totalRevenue: 0,
                totalItems: 0,
                platforms: {},
            })
        }
        const entry = sellerMap.get(seller.id)!
        entry.totalRevenue += Number(sale.totalAmount)
        entry.totalItems += sale.saleItems.length

        for (const si of sale.saleItems) {
            const platform = si.item.platform
            entry.platforms[platform] = (entry.platforms[platform] ?? 0) + 1
        }
    }

    return Array.from(sellerMap.values()).sort(
        (a, b) => b.totalItems - a.totalItems
    )
}

export async function exportSalesCSV(params?: {
    sellerId?: string
    dateFrom?: string
    dateTo?: string
    itemStatus?: string
}): Promise<string> {
    const sales = await prisma.sale.findMany({
        where: buildSaleWhere(params),
        select: {
            buyer: { select: { name: true } },
            shiftClaim: {
                select: {
                    seller: { select: { name: true } },
                    shift: { select: { date: true, shiftType: true } },
                },
            },
            saleItems: {
                select: {
                    priceAtSale: true,
                    paymentType: true,
                    discountAmount: true,
                    item: {
                        select: {
                            name: true,
                            status: true,
                            platform: true,
                            category: { select: { name: true } },
                        },
                    },
                },
            },
            createdAt: true,
        },
        orderBy: { createdAt: "desc" },
    })

    const headers = [
        "Date",
        "Shift",
        "Seller",
        "Buyer",
        "Category",
        "Item",
        "Platform",
        "Price",
        "Discount",
        "Net Price",
        "Payment",
        "Status",
    ]

    const rows: string[][] = []

    for (const sale of sales) {
        for (const si of sale.saleItems) {
            const price = Number(si.priceAtSale)
            const discount = Number(si.discountAmount)
            rows.push([
                new Date(sale.shiftClaim.shift.date).toLocaleDateString("en-PH"),
                sale.shiftClaim.shift.shiftType,
                sale.shiftClaim.seller.name,
                sale.buyer.name,
                si.item.category.name,
                si.item.name,
                si.item.platform,
                price.toString(),
                discount.toString(),
                (price - discount).toString(),
                si.paymentType,
                si.item.status,
            ])
        }
    }

    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
    const csv = [
        headers.map(escape).join(","),
        ...rows.map((row) => row.map(escape).join(",")),
    ].join("\n")

    return csv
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

    const itemIds = sale.saleItems.map((si) => si.itemId)
    await prisma.item.updateMany({
        where: { id: { in: itemIds } },
        data: { status: ItemStatus.COMPLETED },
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