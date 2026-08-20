// app/api/users/[userId]/password/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { changeUserPassword } from "@/features/users/services/user.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

const passwordSchema = z.object({
    password: z.string().min(8, "Password must be at least 8 characters"),
})

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ userId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { userId } = await params

        const body = await request.json()
        const parsed = passwordSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        await changeUserPassword(userId, parsed.data.password)
        return NextResponse.json(
            { data: null, message: "Password updated" },
            { status: 200 }
        )
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "User not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}