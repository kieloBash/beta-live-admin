// app/api/shifts/[shiftId]/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { updateShiftSchema } from "@/features/shifts/schemas/shifts.schema"
import { getShiftById, updateShift } from "@/features/shifts/services/shift.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ shiftId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER, Role.ASSISTANT_OWNER])
        const { shiftId } = await params
        const shift = await getShiftById(shiftId)
        return NextResponse.json({ data: shift }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Shift not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ shiftId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { shiftId } = await params

        const body = await request.json()
        const parsed = updateShiftSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const shift = await updateShift(shiftId, parsed.data)
        return NextResponse.json({ data: shift }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Shift not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}