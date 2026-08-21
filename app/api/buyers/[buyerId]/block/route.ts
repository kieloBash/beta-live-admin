// app/api/buyers/[buyerId]/block/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { blockBuyer, unblockBuyer } from "@/features/buyers/services/buyer.service"
import { Role } from "@/app/generated/prisma/client"

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ buyerId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { buyerId } = await params
        const { action } = await request.json()

        if (action !== "block" && action !== "unblock") {
            return NextResponse.json({ error: "Action must be block or unblock" }, { status: 400 })
        }

        const buyer = action === "block"
            ? await blockBuyer(buyerId)
            : await unblockBuyer(buyerId)

        return NextResponse.json({ data: buyer }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Buyer not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}