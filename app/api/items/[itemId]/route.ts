// app/api/items/[itemId]/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { getItemById } from "@/features/items/services/item.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ itemId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER, Role.ASSISTANT_OWNER])
        const { itemId } = await params
        const item = await getItemById(itemId)
        return NextResponse.json({ data: item }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Item not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}