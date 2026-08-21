// app/api/buyers/frequency/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import prisma from "@/lib/prisma"
import { manilaDayRangeUtc } from "@/lib/utils/timezone"
import { Role } from "@/app/generated/prisma/client"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { searchParams } = request.nextUrl

        const dateFrom = searchParams.get("dateFrom") ?? undefined
        const dateTo = searchParams.get("dateTo") ?? undefined
        const limit = parseInt(searchParams.get("limit") ?? "20")

        const where: Record<string, unknown> = { isVoided: false }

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
            where.createdAt = dateFilter
        }

        const buyers = await prisma.buyer.findMany({
            select: {
                id: true,
                name: true,
                isBlocked: true,
                createdAt: true,
                tagAssignments: {
                    select: { tag: { select: { id: true, name: true } } },
                },
                sales: {
                    where,
                    select: {
                        id: true,
                        totalAmount: true,
                        createdAt: true,
                        saleItems: { select: { id: true } },
                    },
                },
            },
        })

        const enriched = buyers
            .map((buyer) => {
                const totalSales = buyer.sales.length
                const totalSpend = buyer.sales.reduce((sum, s) => sum + Number(s.totalAmount), 0)
                const totalItems = buyer.sales.reduce((sum, s) => sum + s.saleItems.length, 0)
                const avgSpend = totalSales > 0 ? totalSpend / totalSales : 0
                const lastPurchase = buyer.sales.length > 0
                    ? buyer.sales.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0].createdAt
                    : null

                return {
                    id: buyer.id,
                    name: buyer.name,
                    isBlocked: buyer.isBlocked,
                    tags: buyer.tagAssignments.map((a) => a.tag),
                    totalSales,
                    totalSpend,
                    totalItems,
                    avgSpend,
                    lastPurchase,
                    memberSince: buyer.createdAt,
                }
            })
            .filter((b) => b.totalSales > 0)
            .sort((a, b) => b.totalSales - a.totalSales)
            .slice(0, limit)

        return NextResponse.json({ data: enriched }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}