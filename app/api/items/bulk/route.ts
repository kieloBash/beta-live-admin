// app/api/items/bulk/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { addItem } from "@/features/items/services/item.service"
import { bulkSubmitSchema } from "@/features/items/schemas/bulk-entry.schema"
import { Role } from "@/app/generated/prisma/client"

export async function POST(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])

        const body = await request.json()
        const parsed = bulkSubmitSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const { shiftClaimId, entries } = parsed.data

        const results: {
            buyerName: string
            success: number
            failed: number
            errors: string[]
        }[] = []

        for (const entry of entries) {
            const buyerResult = {
                buyerName: entry.buyerName,
                success: 0,
                failed: 0,
                errors: [] as string[],
            }

            for (const item of entry.items) {
                try {
                    await addItem({
                        shiftClaimId,
                        buyerId: entry.buyerId,
                        categoryId: item.categoryId,
                        price: item.price,
                        platform: item.platform,
                        paymentType: item.paymentType,
                        discountAmount: item.discountAmount,
                        notes: item.notes,
                    })
                    buyerResult.success++
                } catch (err) {
                    buyerResult.failed++
                    buyerResult.errors.push(
                        err instanceof Error ? err.message : "Failed to add item"
                    )
                }
            }

            results.push(buyerResult)
        }

        const totalSuccess = results.reduce((sum, r) => sum + r.success, 0)
        const totalFailed = results.reduce((sum, r) => sum + r.failed, 0)

        return NextResponse.json(
            { data: { results, totalSuccess, totalFailed } },
            { status: 200 }
        )
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}