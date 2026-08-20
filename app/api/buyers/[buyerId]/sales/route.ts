// app/api/buyers/[buyerId]/sales/route.ts

import { Role } from "@/app/generated/prisma/client"
import { getBuyerSales } from "@/features/sales/services/sale.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ buyerId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { buyerId } = await params
        const sales = await getBuyerSales(buyerId)
        return NextResponse.json({ data: sales }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}