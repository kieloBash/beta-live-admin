// app/api/buyers/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { createBuyerSchema } from "@/features/buyers/schemas/buyers.schema"
import {
    createBuyer,
    searchBuyers,
} from "@/features/buyers/services/buyer.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER, Role.ASSISTANT_OWNER])
        const search = request.nextUrl.searchParams.get("search") ?? ""
        const buyers = await searchBuyers(search)
        return NextResponse.json({ data: buyers }, { status: 200 })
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
        const parsed = createBuyerSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const buyer = await createBuyer(parsed.data)
        return NextResponse.json({ data: buyer }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}