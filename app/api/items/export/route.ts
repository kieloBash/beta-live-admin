// app/api/items/export/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { getItems } from "@/features/items/services/item.service"
import { Role } from "@/app/generated/prisma/client"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.ASSISTANT_OWNER])
        const { searchParams } = request.nextUrl

        const sellerId = searchParams.get("sellerId") ?? undefined
        const status = searchParams.get("status") ?? undefined
        const search = searchParams.get("search") ?? undefined
        const buyerSearch = searchParams.get("buyerSearch") ?? undefined

        const items = await getItems({ sellerId, status, search, buyerSearch })

        const headers = [
            "Date",
            "Category",
            "Item",
            "Seller",
            "Buyer",
            "Platform",
            "Price",
            "Discount",
            "Net Price",
            "Payment",
            "Status",
        ]

        const escape = (v: string) => `"${String(v).replace(/"/g, '""')}"`

        const rows = items.map((item) => {
            const si = item.saleItems[0]
            const price = si ? Number(si.priceAtSale) : 0
            const discount = si ? Number(si.discountAmount) : 0
            const buyer = (si as unknown as { sale?: { buyer?: { name: string } } })?.sale?.buyer?.name ?? "—"

            return [
                new Date(item.createdAt).toLocaleDateString("en-PH"),
                item.category.name,
                item.name,
                item.shiftClaim.seller.name,
                buyer,
                item.platform,
                price.toString(),
                discount.toString(),
                (price - discount).toString(),
                si?.paymentType ?? "—",
                item.status,
            ].map(escape).join(",")
        })

        const csv = [headers.map(escape).join(","), ...rows].join("\n")
        const filename = `items-export-${new Date().toISOString().split("T")[0]}.csv`

        return new NextResponse(csv, {
            status: 200,
            headers: {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": `attachment; filename="${filename}"`,
            },
        })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}