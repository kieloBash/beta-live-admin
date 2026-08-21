// app/api/payroll/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { getPayroll } from "@/features/payroll/services/payroll.service"
import { Role } from "@/app/generated/prisma/client"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { searchParams } = request.nextUrl

        const dateFrom = searchParams.get("dateFrom")
        const dateTo = searchParams.get("dateTo")
        const sellerId = searchParams.get("sellerId") ?? undefined

        if (!dateFrom || !dateTo) {
            return NextResponse.json(
                { error: "dateFrom and dateTo are required" },
                { status: 400 }
            )
        }

        const payroll = await getPayroll({ dateFrom, dateTo, sellerId })
        return NextResponse.json({ data: payroll }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}