// app/api/items/[itemId]/status/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { updateItemStatusSchema } from "@/features/items/schemas/items.schema"
import { updateItemStatus } from "@/features/items/services/item.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ itemId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.ASSISTANT_OWNER])
        const { itemId } = await params

        const body = await request.json()
        const parsed = updateItemStatusSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const item = await updateItemStatus(itemId, parsed.data)
        return NextResponse.json({ data: item }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Item not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}