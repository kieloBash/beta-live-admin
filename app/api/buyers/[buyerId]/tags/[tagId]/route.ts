// app/api/buyers/[buyerId]/tags/[tagId]/route.ts

import { Role } from "@/app/generated/prisma/enums";
import { removeTag } from "@/features/buyers/services/buyer.service";
import { requireRole } from "@/lib/auth/guard";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ buyerId: string; tagId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { buyerId, tagId } = await params
        await removeTag(buyerId, tagId)
        return NextResponse.json({ data: null }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Tag assignment not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}