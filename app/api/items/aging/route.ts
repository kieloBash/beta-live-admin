// app/api/items/aging/route.ts

import { Role } from "@/app/generated/prisma/client"
import { getAgingCount, getAgingItems } from "@/features/items/services/aging.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.ASSISTANT_OWNER])
        const countOnly = request.nextUrl.searchParams.get("countOnly") === "true"

        if (countOnly) {
            const count = await getAgingCount()
            return NextResponse.json({ data: { count } }, { status: 200 })
        }

        const items = await getAgingItems()
        return NextResponse.json({ data: items }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}