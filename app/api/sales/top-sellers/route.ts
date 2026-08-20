// app/api/sales/top-sellers/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { getTopSellers } from "@/features/sales/services/sale.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { searchParams } = request.nextUrl

        const dateFrom = searchParams.get("dateFrom") ?? undefined
        const dateTo = searchParams.get("dateTo") ?? undefined
        const itemStatus = searchParams.get("itemStatus") ?? undefined

        const topSellers = await getTopSellers({ dateFrom, dateTo, itemStatus })
        return NextResponse.json({ data: topSellers }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}