// app/api/commission-brackets/[bracketId]/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { updateBracket, deleteBracket } from "@/features/commission-brackets/services/commission-bracket.service"
import { updateBracketSchema } from "@/features/commission-brackets/schemas/commission-brackets.schema"
import { Role } from "@/app/generated/prisma/client"

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ bracketId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { bracketId } = await params
        const body = await request.json()
        const parsed = updateBracketSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
        }
        const bracket = await updateBracket(bracketId, parsed.data)
        return NextResponse.json({ data: bracket }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Bracket not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ bracketId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { bracketId } = await params
        await deleteBracket(bracketId)
        return NextResponse.json({ data: null }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Bracket not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}