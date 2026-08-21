// app/api/reports/platform/route.ts

import { Role } from "@/app/generated/prisma/client"
import { requireRole } from "@/lib/auth/guard"
import prisma from "@/lib/prisma"
import { manilaDayRangeUtc } from "@/lib/utils/timezone"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { searchParams } = request.nextUrl

        const dateFrom = searchParams.get("dateFrom") ?? undefined
        const dateTo = searchParams.get("dateTo") ?? undefined
        const sellerId = searchParams.get("sellerId") ?? undefined

        const where: Record<string, unknown> = {}

        if (dateFrom || dateTo) {
            const dateFilter: Record<string, Date> = {}
            if (dateFrom) {
                const [start] = manilaDayRangeUtc(new Date(dateFrom))
                dateFilter.gte = start
            }
            if (dateTo) {
                const [, end] = manilaDayRangeUtc(new Date(dateTo))
                dateFilter.lte = end
            }
            where.shiftClaim = {
                shift: { date: dateFilter },
                ...(sellerId ? { sellerId } : {}),
            }
        } else if (sellerId) {
            where.shiftClaim = { sellerId }
        }

        const items = await prisma.item.findMany({
            where,
            select: {
                platform: true,
                status: true,
                saleItems: {
                    select: {
                        priceAtSale: true,
                        discountAmount: true,
                        appliedBundleItem: { select: { appliedBundleId: true } },
                    },
                },
            },
        })

        // Aggregate by platform
        const platformMap = new Map<string, {
            platform: string
            totalItems: number
            totalRevenue: number
            byStatus: Record<string, number>
        }>()

        for (const item of items) {
            const p = item.platform
            if (!platformMap.has(p)) {
                platformMap.set(p, { platform: p, totalItems: 0, totalRevenue: 0, byStatus: {} })
            }
            const entry = platformMap.get(p)!
            entry.totalItems++
            entry.byStatus[item.status] = (entry.byStatus[item.status] ?? 0) + 1

            const si = item.saleItems[0]
            if (si && !si.appliedBundleItem) {
                entry.totalRevenue += Number(si.priceAtSale) - Number(si.discountAmount)
            }
        }

        const result = Array.from(platformMap.values()).sort((a, b) => b.totalItems - a.totalItems)
        return NextResponse.json({ data: result }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}