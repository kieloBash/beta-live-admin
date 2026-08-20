// app/api/sales/[saleId]/route.ts

import { Role } from "@/app/generated/prisma/client"
import { updateSaleSchema } from "@/features/sales/schemas/sales.schema"
import { getSaleById, updateSale } from "@/features/sales/services/sale.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ saleId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { saleId } = await params
        const sale = await getSaleById(saleId)
        return NextResponse.json({ data: sale }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Sale not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ saleId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { saleId } = await params

        const body = await request.json()
        const parsed = updateSaleSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const sale = await updateSale(saleId, parsed.data)
        return NextResponse.json({ data: sale }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Sale not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}