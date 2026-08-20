// app/api/categories/[categoryId]/quick-prices/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { addQuickPriceSchema } from "@/features/categories"
import { addQuickPrice } from "@/features/categories/services/category.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ categoryId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { categoryId } = await params

        const body = await request.json()
        const parsed = addQuickPriceSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const quickPrice = await addQuickPrice(categoryId, parsed.data)
        return NextResponse.json({ data: quickPrice }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Category not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}