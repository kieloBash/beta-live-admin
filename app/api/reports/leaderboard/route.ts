// app/api/reports/leaderboard/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { getTopSellers } from "@/features/sales/services/sale.service"
import { Role } from "@/app/generated/prisma/client"

export async function GET(request: NextRequest) {
    try {
        // Both admin and sellers can see the leaderboard
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { searchParams } = request.nextUrl

        const dateFrom = searchParams.get("dateFrom") ?? undefined
        const dateTo = searchParams.get("dateTo") ?? undefined

        const leaderboard = await getTopSellers({ dateFrom, dateTo })
        return NextResponse.json({ data: leaderboard }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}