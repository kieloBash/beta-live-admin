// app/api/buyers/similar/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { findSimilarBuyers } from "@/features/buyers/services/buyer.service"
import { Role } from "@/app/generated/prisma/enums"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const name = request.nextUrl.searchParams.get("name") ?? ""

        if (!name.trim()) {
            return NextResponse.json({ data: [] }, { status: 200 })
        }

        const similar = await findSimilarBuyers(name)
        return NextResponse.json({ data: similar }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}