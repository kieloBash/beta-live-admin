// app/api/buyers/[buyerId]/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { updateBuyerSchema } from "@/features/buyers/schemas/buyers.schema"
import { getBuyerById, updateBuyer } from "@/features/buyers/services/buyer.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ buyerId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER, Role.ASSISTANT_OWNER])
        const { buyerId } = await params
        const buyer = await getBuyerById(buyerId)
        return NextResponse.json({ data: buyer }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Buyer not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ buyerId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { buyerId } = await params

        const body = await request.json()
        const parsed = updateBuyerSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const buyer = await updateBuyer(buyerId, parsed.data)
        return NextResponse.json({ data: buyer }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Buyer not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}