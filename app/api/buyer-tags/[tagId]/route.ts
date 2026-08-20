// app/api/buyer-tags/[tagId]/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { deleteBuyerTag } from "@/features/buyer-tags/services/buyer-tag.service"
import { Role } from "@/app/generated/prisma/enums"

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ tagId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { tagId } = await params
        await deleteBuyerTag(tagId)
        return NextResponse.json({ data: null }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Tag not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}