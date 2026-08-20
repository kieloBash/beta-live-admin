// app/api/buyers/[buyerId]/tags/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { assignTagSchema } from "@/features/buyers/schemas/buyers.schema"
import { assignTag } from "@/features/buyers/services/buyer.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ buyerId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { buyerId } = await params

        const body = await request.json()
        const parsed = assignTagSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const assignment = await assignTag(buyerId, parsed.data.tagId)
        return NextResponse.json({ data: assignment }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Buyer not found" || message === "Tag not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}