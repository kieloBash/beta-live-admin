// app/api/items/bundle/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { addBundleSchema } from "@/features/items/schemas/items.schema"
import { addBundle } from "@/features/items/services/item.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])

        const body = await request.json()
        const parsed = addBundleSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const sale = await addBundle(parsed.data)
        return NextResponse.json({ data: sale }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}