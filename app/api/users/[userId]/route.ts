// app/api/users/[userId]/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { getUserById, updateUser } from "@/features/users/services/user.service"
import { updateUserSchema } from "@/features/users"
import { Role } from "@/app/generated/prisma/enums"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ userId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { userId } = await params
        const user = await getUserById(userId)
        return NextResponse.json({ data: user }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "User not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ userId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { userId } = await params

        const body = await request.json()
        const parsed = updateUserSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const user = await updateUser(userId, parsed.data)
        return NextResponse.json({ data: user }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "User not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}