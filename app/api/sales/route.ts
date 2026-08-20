// app/api/sales/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { getSales } from "@/features/sales/services/sale.service"
import { Role } from "@/app/generated/prisma/enums"

export async function GET(request: NextRequest) {
    try {
        const payload = await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { searchParams } = request.nextUrl

        const shiftClaimId = searchParams.get("shiftClaimId") ?? undefined
        const buyerId = searchParams.get("buyerId") ?? undefined
        const dateFrom = searchParams.get("dateFrom") ?? undefined
        const dateTo = searchParams.get("dateTo") ?? undefined
        const itemStatus = searchParams.get("itemStatus") ?? undefined
        const sellerId =
            payload.role === Role.SELLER
                ? payload.sub
                : searchParams.get("sellerId") ?? undefined

        const sales = await getSales({ shiftClaimId, sellerId, buyerId, dateFrom, dateTo, itemStatus })
        return NextResponse.json({ data: sales }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}