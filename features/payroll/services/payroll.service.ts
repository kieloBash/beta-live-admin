// features/payroll/services/payroll.service.ts

import prisma from "@/lib/prisma"
import { manilaDayRangeUtc } from "@/lib/utils/timezone"
import type { PayrollSummary } from "@/features/payroll/types/payroll.types"

export async function getPayroll(params: {
    dateFrom: string
    dateTo: string
    sellerId?: string
}): Promise<PayrollSummary> {
    const [startUtc] = manilaDayRangeUtc(new Date(params.dateFrom))
    const [, endUtc] = manilaDayRangeUtc(new Date(params.dateTo))

    const where: Record<string, unknown> = {
        isVoided: false,
        shiftClaim: {
            shift: { date: { gte: startUtc, lte: endUtc } },
            ...(params.sellerId ? { sellerId: params.sellerId } : {}),
        },
    }

    const sales = await prisma.sale.findMany({
        where,
        select: {
            id: true,
            totalAmount: true,
            commissionRate: true,
            commissionAmount: true,
            shiftClaim: {
                select: {
                    id: true,
                    seller: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            commissionRate: true,
                        },
                    },
                    shift: { select: { date: true, shiftType: true } },
                },
            },
            saleItems: { select: { id: true } },
        },
        orderBy: { createdAt: "asc" },
    })

    // Group by seller
    const sellerMap = new Map<
        string,
        {
            seller: { id: string; name: string; username: string; commissionRate: string | null }
            shiftClaimIds: Set<string>
            itemsSold: number
            totalRevenue: number
            totalCommission: number
            sales: {
                id: string
                date: string
                shiftType: string
                totalAmount: string
                commissionAmount: string | null
            }[]
        }
    >()

    for (const sale of sales) {
        const { seller, shift, id: claimId } = sale.shiftClaim
        const sellerId = seller.id

        if (!sellerMap.has(sellerId)) {
            sellerMap.set(sellerId, {
                seller: {
                    id: seller.id,
                    name: seller.name,
                    username: seller.username,
                    commissionRate: seller.commissionRate ? String(seller.commissionRate) : null,
                },
                shiftClaimIds: new Set(),
                itemsSold: 0,
                totalRevenue: 0,
                totalCommission: 0,
                sales: [],
            })
        }

        const entry = sellerMap.get(sellerId)!
        entry.shiftClaimIds.add(claimId)
        entry.itemsSold += sale.saleItems.length
        entry.totalRevenue += Number(sale.totalAmount)
        entry.totalCommission += Number(sale.commissionAmount ?? 0)
        entry.sales.push({
            id: sale.id,
            date: new Date(shift.date).toLocaleDateString("en-PH"),
            shiftType: shift.shiftType,
            totalAmount: String(sale.totalAmount),
            commissionAmount: sale.commissionAmount ? String(sale.commissionAmount) : null,
        })
    }

    const entries = Array.from(sellerMap.values())
        .map((entry) => ({
            seller: entry.seller,
            shiftsWorked: entry.shiftClaimIds.size,
            itemsSold: entry.itemsSold,
            totalRevenue: entry.totalRevenue,
            totalCommission: entry.totalCommission,
            sales: entry.sales,
        }))
        .sort((a, b) => b.totalRevenue - a.totalRevenue)

    return {
        dateFrom: params.dateFrom,
        dateTo: params.dateTo,
        entries,
        grandTotalRevenue: entries.reduce((sum, e) => sum + e.totalRevenue, 0),
        grandTotalCommission: entries.reduce((sum, e) => sum + e.totalCommission, 0),
    }
}

export async function exportPayrollCSV(params: {
    dateFrom: string
    dateTo: string
    sellerId?: string
}): Promise<string> {
    const payroll = await getPayroll(params)

    const headers = [
        "Seller",
        "Username",
        "Commission Rate",
        "Shifts Worked",
        "Items Sold",
        "Total Revenue",
        "Total Commission",
    ]

    const escape = (v: string) => `"${String(v).replace(/"/g, '""')}"`

    const rows = payroll.entries.map((entry) => [
        entry.seller.name,
        entry.seller.username,
        entry.seller.commissionRate
            ? `${(Number(entry.seller.commissionRate) * 100).toFixed(1)}%`
            : "N/A",
        entry.shiftsWorked.toString(),
        entry.itemsSold.toString(),
        entry.totalRevenue.toString(),
        entry.totalCommission.toFixed(2),
    ].map(escape).join(","))

    return [headers.map(escape).join(","), ...rows].join("\n")
}