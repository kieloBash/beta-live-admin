// app/api/shifts/alerts/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { getUnacknowledgedAlertCount } from "@/features/shifts/services/shift.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const count = await getUnacknowledgedAlertCount()
        return NextResponse.json({ data: { count } }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}