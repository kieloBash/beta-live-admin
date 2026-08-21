// app/api/commission-brackets/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { getBrackets, createBracket } from "@/features/commission-brackets/services/commission-bracket.service"
import { createBracketSchema } from "@/features/commission-brackets/schemas/commission-brackets.schema"
import { Role } from "@/app/generated/prisma/client"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const brackets = await getBrackets()
        return NextResponse.json({ data: brackets }, { status: 200 })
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
        const parsed = createBracketSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
        }
        const bracket = await createBracket(parsed.data)
        return NextResponse.json({ data: bracket }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}