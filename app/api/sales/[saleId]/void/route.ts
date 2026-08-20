// app/api/sales/[saleId]/void/route.ts

import { Role } from "@/app/generated/prisma/client"
import { voidSale } from "@/features/sales/services/sale.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ saleId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { saleId } = await params
        const sale = await voidSale(saleId)
        return NextResponse.json({ data: sale }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Sale not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}