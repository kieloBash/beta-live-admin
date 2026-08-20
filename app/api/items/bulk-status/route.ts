// app/api/items/bulk-status/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { bulkUpdateItemStatusSchema } from "@/features/items/schemas/items.schema"
import { bulkUpdateItemStatus } from "@/features/items/services/item.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function PATCH(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.ASSISTANT_OWNER])

        const body = await request.json()
        const parsed = bulkUpdateItemStatusSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const results = await bulkUpdateItemStatus(parsed.data)
        return NextResponse.json({ data: results }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}