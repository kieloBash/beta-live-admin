// app/api/shifts/[shiftId]/claim/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { claimShiftSchema } from "@/features/shifts/schemas/shifts.schema"
import { claimShift } from "@/features/shifts/services/shift.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ shiftId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { shiftId } = await params

        const body = await request.json()
        const parsed = claimShiftSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const claim = await claimShift(shiftId, parsed.data)
        return NextResponse.json({ data: claim }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Shift not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}