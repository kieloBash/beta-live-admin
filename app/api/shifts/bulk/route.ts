// app/api/shifts/bulk/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { bulkCreateShifts } from "@/features/shifts/services/shift.service"
import { bulkCreateShiftsSchema } from "@/features/shifts/schemas/shifts.schema"
import { Role } from "@/app/generated/prisma/enums"

export async function POST(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])

        const body = await request.json()
        const parsed = bulkCreateShiftsSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const shifts = await bulkCreateShifts(parsed.data)
        return NextResponse.json({ data: shifts }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}