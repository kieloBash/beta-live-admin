// features/payroll/services/payroll.service.ts

import prisma from "@/lib/prisma"
import { manilaDayRangeUtc } from "@/lib/utils/timezone"
import { findBracketForAvgSales } from "@/features/commission-brackets/services/commission-bracket.service"
import type { PayrollSummary, PayrollEntry } from "@/features/payroll/types/payroll.types"
import { ItemStatus } from "@/app/generated/prisma/enums"

export async function getPayroll(params: {
    dateFrom: string
    dateTo: string
    sellerId?: string
}): Promise<PayrollSummary> {
    const [startUtc] = manilaDayRangeUtc(new Date(params.dateFrom))
    const [, endUtc] = manilaDayRangeUtc(new Date(params.dateTo))

    // Fetch all shift claims in the date range
    const claims = await prisma.shiftClaim.findMany({
        where: {
            shift: { date: { gte: startUtc, lte: endUtc } },
            ...(params.sellerId ? { sellerId: params.sellerId } : {}),
            status: "COMPLETED",
        },
        select: {
            id: true,
            seller: {
                select: {
                    id: true,
                    name: true,
                    username: true,
                    commissionRate: true,
                    dailyRate: true,
                },
            },
            shift: { select: { date: true, shiftType: true } },
            sales: {
                where: {
                    isVoided: false,
                    saleItems: { some: { item: { status: ItemStatus.SOLD_CONFIRMED } } } //only compute the commission based on their solde confirmed
                },
                select: {
                    id: true,
                    totalAmount: true,
                    saleItems: { select: { id: true } },
                },
            },
        },
    })

    // Group claims by seller
    type SellerAccum = {
        seller: {
            id: string
            name: string
            username: string
            commissionRate: string | null
            dailyRate: string | null
        }
        shifts: {
            claimId: string
            date: string
            shiftType: string
            revenue: number
            itemCount: number
        }[]
        totalRevenue: number
        totalItems: number
    }

    const sellerMap = new Map<string, SellerAccum>()

    for (const claim of claims) {
        const sellerId = claim.seller.id
        if (!sellerMap.has(sellerId)) {
            sellerMap.set(sellerId, {
                seller: {
                    id: claim.seller.id,
                    name: claim.seller.name,
                    username: claim.seller.username,
                    commissionRate: claim.seller.commissionRate
                        ? String(claim.seller.commissionRate) : null,
                    dailyRate: claim.seller.dailyRate
                        ? String(claim.seller.dailyRate) : null,
                },
                shifts: [],
                totalRevenue: 0,
                totalItems: 0,
            })
        }

        const entry = sellerMap.get(sellerId)!
        const shiftRevenue = claim.sales.reduce(
            (sum, s) => sum + Number(s.totalAmount), 0
        )
        const shiftItems = claim.sales.reduce(
            (sum, s) => sum + s.saleItems.length, 0
        )

        entry.shifts.push({
            claimId: claim.id,
            date: new Date(claim.shift.date).toLocaleDateString("en-PH"),
            shiftType: claim.shift.shiftType,
            revenue: shiftRevenue,
            itemCount: shiftItems,
        })

        entry.totalRevenue += shiftRevenue
        entry.totalItems += shiftItems
    }

    // Compute payroll per seller using brackets
    const entries: PayrollEntry[] = []

    for (const accum of sellerMap.values()) {
        const shiftsWorked = accum.shifts.length
        const totalRevenue = accum.totalRevenue
        const dailyRate = Number(accum.seller.dailyRate ?? 0)
        const basePay = shiftsWorked * dailyRate

        // Avg revenue per shift → find bracket
        const avgSalesPerShift = shiftsWorked > 0 ? totalRevenue / shiftsWorked : 0
        const { rate, cashBonus, bracket } = await findBracketForAvgSales(avgSalesPerShift)

        // Commission = totalRevenue × bracket rate (not flat per-sale rate)
        const commissionAmount = totalRevenue * rate
        const totalPay = basePay + commissionAmount + cashBonus

        entries.push({
            seller: accum.seller,
            shiftsWorked,
            itemsSold: accum.totalItems,
            totalRevenue,
            avgSalesPerShift: Math.round(avgSalesPerShift),
            basePay,
            commissionRate: rate,
            commissionAmount,
            cashBonus,
            totalPay,
            bracketLabel: bracket
                ? `₱${Number(bracket.loAmount).toLocaleString()} – ${bracket.hiAmount !== null
                    ? `₱${Number(bracket.hiAmount).toLocaleString()}`
                    : "up"
                } (${(rate * 100).toFixed(2)}%)`
                : "No bracket matched",
            shifts: accum.shifts,
        })
    }

    entries.sort((a, b) => b.totalRevenue - a.totalRevenue)

    return {
        dateFrom: params.dateFrom,
        dateTo: params.dateTo,
        entries,
        grandTotalRevenue: entries.reduce((sum, e) => sum + e.totalRevenue, 0),
        grandTotalCommission: entries.reduce((sum, e) => sum + e.commissionAmount, 0),
        grandTotalBasePay: entries.reduce((sum, e) => sum + e.basePay, 0),
        grandTotalCashBonus: entries.reduce((sum, e) => sum + e.cashBonus, 0),
        grandTotalPay: entries.reduce((sum, e) => sum + e.totalPay, 0),
    }
}

export async function exportPayrollCSV(params: {
    dateFrom: string
    dateTo: string
    sellerId?: string
}): Promise<string> {
    const payroll = await getPayroll(params)

    const headers = [
        "Seller", "Username", "Shifts Worked", "Items Sold",
        "Total Revenue", "Avg Sales/Shift", "Bracket",
        "Commission Rate", "Commission Amount", "Cash Bonus",
        "Daily Rate", "Base Pay", "Total Pay",
    ]

    const escape = (v: string) => `"${String(v).replace(/"/g, '""')}"`

    const rows = payroll.entries.map((e) => [
        e.seller.name,
        e.seller.username,
        e.shiftsWorked.toString(),
        e.itemsSold.toString(),
        e.totalRevenue.toFixed(2),
        e.avgSalesPerShift.toString(),
        e.bracketLabel,
        `${(e.commissionRate * 100).toFixed(2)}%`,
        e.commissionAmount.toFixed(2),
        e.cashBonus.toFixed(2),
        e.seller.dailyRate ?? "0",
        e.basePay.toFixed(2),
        e.totalPay.toFixed(2),
    ].map(escape).join(","))

    return [headers.map(escape).join(","), ...rows].join("\n")
}