// app/api/shifts/[shiftId]/claims/[claimId]/route.ts

import { Role } from "@/app/generated/prisma/enums";
import {
    completeClaim,
    removeClaim,
} from "@/features/shifts/services/shift.service";
import { requireRole } from "@/lib/auth/guard";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ shiftId: string; claimId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { shiftId, claimId } = await params
        const claim = await completeClaim(shiftId, claimId)
        return NextResponse.json({ data: claim }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Shift claim not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ shiftId: string; claimId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { shiftId, claimId } = await params
        await removeClaim(shiftId, claimId)
        return NextResponse.json({ data: null }, { status: 200 })
    } catch (error: any) {
        if (error instanceof NextResponse) return error
        let message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Shift claim not found" ? 404 : 500
        if (error.code === 'P2003') {
            message = "Can not delete claim because the seller has already added invoices!"
        }
        console.log(error.code)
        console.log(message)
        return NextResponse.json({ error: message }, { status })
    }
}