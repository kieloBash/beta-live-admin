// app/api/sales/export/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { exportSalesCSV } from "@/features/sales/services/sale.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { searchParams } = request.nextUrl

        const sellerId = searchParams.get("sellerId") ?? undefined
        const dateFrom = searchParams.get("dateFrom") ?? undefined
        const dateTo = searchParams.get("dateTo") ?? undefined
        const itemStatus = searchParams.get("itemStatus") ?? undefined

        const csv = await exportSalesCSV({ sellerId, dateFrom, dateTo, itemStatus })

        const filename = `sales-${dateFrom ?? "all"}-to-${dateTo ?? "all"}.csv`

        return new NextResponse(csv, {
            status: 200,
            headers: {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": `attachment; filename="${filename}"`,
            },
        })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}