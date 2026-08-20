// app/api/items/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { addItemSchema } from "@/features/items/schemas/items.schema"
import { addItem, getItems } from "@/features/items/services/item.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        const payload = await requireRole(request, [
            Role.ADMIN,
            Role.SELLER,
            Role.ASSISTANT_OWNER,
        ])

        const { searchParams } = request.nextUrl
        const shiftClaimId = searchParams.get("shiftClaimId") ?? undefined
        const status = searchParams.get("status") ?? undefined
        const search = searchParams.get("search") ?? undefined
        const buyerSearch = searchParams.get("buyerSearch") ?? undefined

        // Sellers can only see their own items
        const sellerId =
            payload.role === Role.SELLER
                ? payload.sub
                : searchParams.get("sellerId") ?? undefined

        const items = await getItems({ shiftClaimId, sellerId, status, search, buyerSearch })
        return NextResponse.json({ data: items }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])

        const body = await request.json()
        const parsed = addItemSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const item = await addItem(parsed.data)
        return NextResponse.json({ data: item }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}