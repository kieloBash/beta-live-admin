// app/api/bundle-prices/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { createBundlePriceSchema } from "@/features/bundle-prices"
import {
    createBundlePrice,
    getBundlePrices,
} from "@/features/bundle-prices/services/bundle-price.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const bundles = await getBundlePrices()
        return NextResponse.json({ data: bundles }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])

        const body = await request.json()
        const parsed = createBundlePriceSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const bundle = await createBundlePrice(parsed.data)
        return NextResponse.json({ data: bundle }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}