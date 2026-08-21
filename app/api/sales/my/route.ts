// app/api/sales/my/route.ts

import { Role } from "@/app/generated/prisma/client"
import { getSales } from "@/features/sales/services/sale.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        const payload = await requireRole(request, [Role.SELLER, Role.ADMIN])
        const { searchParams } = request.nextUrl

        const dateFrom = searchParams.get("dateFrom") ?? undefined
        const dateTo = searchParams.get("dateTo") ?? undefined
        const itemStatus = searchParams.get("itemStatus") ?? undefined

        const sales = await getSales({
            sellerId: payload.sub,
            dateFrom,
            dateTo,
            itemStatus,
        })

        return NextResponse.json({ data: sales }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}