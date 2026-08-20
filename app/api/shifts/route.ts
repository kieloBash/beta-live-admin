// app/api/shifts/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { getShifts } from "@/features/shifts/services/shift.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER, Role.ASSISTANT_OWNER])
        const weekStart = request.nextUrl.searchParams.get("weekStart") ?? undefined
        const sellerId = request.nextUrl.searchParams.get("sellerId") ?? undefined
        const shifts = await getShifts({ weekStart, sellerId })
        return NextResponse.json({ data: shifts }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}