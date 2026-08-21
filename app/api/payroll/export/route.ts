// app/api/payroll/export/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { exportPayrollCSV } from "@/features/payroll/services/payroll.service"
import { Role } from "@/app/generated/prisma/client"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { searchParams } = request.nextUrl

        const dateFrom = searchParams.get("dateFrom")
        const dateTo = searchParams.get("dateTo")
        const sellerId = searchParams.get("sellerId") ?? undefined

        if (!dateFrom || !dateTo) {
            return NextResponse.json({ error: "dateFrom and dateTo are required" }, { status: 400 })
        }

        const csv = await exportPayrollCSV({ dateFrom, dateTo, sellerId })
        const filename = `payroll-${dateFrom}-to-${dateTo}.csv`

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