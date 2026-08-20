// app/api/bundle-prices/[bundlePriceId]/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { updateBundlePriceSchema } from "@/features/bundle-prices"
import {
    deleteBundlePrice,
    updateBundlePrice,
} from "@/features/bundle-prices/services/bundle-price.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ bundlePriceId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { bundlePriceId } = await params

        const body = await request.json()
        const parsed = updateBundlePriceSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const bundle = await updateBundlePrice(bundlePriceId, parsed.data)
        return NextResponse.json({ data: bundle }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Bundle price not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ bundlePriceId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { bundlePriceId } = await params
        await deleteBundlePrice(bundlePriceId)
        return NextResponse.json({ data: null }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Bundle price not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}