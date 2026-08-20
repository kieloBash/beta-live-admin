// app/api/users/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { getUsers, createUser } from "@/features/users/services/user.service"
import { createUserSchema } from "@/features/users"
import { Role } from "@/app/generated/prisma/enums"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const users = await getUsers()
        return NextResponse.json({ data: users }, { status: 200 })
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
        const parsed = createUserSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const user = await createUser(parsed.data)
        return NextResponse.json({ data: user }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}