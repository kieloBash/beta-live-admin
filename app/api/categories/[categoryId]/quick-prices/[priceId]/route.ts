// app/api/categories/[categoryId]/quick-prices/[priceId]/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { updateQuickPriceSchema } from "@/features/categories"
import {
    deleteQuickPrice,
    updateQuickPrice,
} from "@/features/categories/services/category.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ categoryId: string; priceId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { categoryId, priceId } = await params

        const body = await request.json()
        const parsed = updateQuickPriceSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const quickPrice = await updateQuickPrice(categoryId, priceId, parsed.data)
        return NextResponse.json({ data: quickPrice }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Quick price not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ categoryId: string; priceId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { categoryId, priceId } = await params
        await deleteQuickPrice(categoryId, priceId)
        return NextResponse.json({ data: null }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Quick price not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}