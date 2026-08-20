// app/api/buyer-tags/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import {
    getBuyerTags,
    createBuyerTag,
} from "@/features/buyer-tags/services/buyer-tag.service"
import { createBuyerTagSchema } from "@/features/buyer-tags/schemas/buyer-tags.schema"
import { Role } from "@/app/generated/prisma/enums"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const tags = await getBuyerTags()
        return NextResponse.json({ data: tags }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])

        const body = await request.json()
        const parsed = createBuyerTagSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const tag = await createBuyerTag(parsed.data)
        return NextResponse.json({ data: tag }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}