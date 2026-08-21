// app/api/shifts/export/route.ts

import { Role } from "@/app/generated/prisma/client"
import { getShifts } from "@/features/shifts/services/shift.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { searchParams } = request.nextUrl

        const weekStart = searchParams.get("weekStart") ?? undefined
        const sellerId = searchParams.get("sellerId") ?? undefined

        const shifts = await getShifts({ weekStart, sellerId })

        const headers = [
            "Date",
            "Shift Type",
            "Status",
            "Assigned Seller",
            "Actual Sellers",
            "Backup",
            "Alert Acknowledged",
            "Claims Count",
        ]

        const escape = (v: string) => `"${String(v).replace(/"/g, '""')}"`

        const rows = shifts.map((shift) => {
            const assignedSeller = shift.assignedSeller?.name ?? "Unassigned"
            const actualSellers = shift.claims.map((c) => c.seller.name).join(", ") || "—"
            const hasBackup = shift.claims.some((c) => c.isBackup) ? "Yes" : "No"
            const allAcknowledged = shift.claims
                .filter((c) => c.isBackup)
                .every((c) => c.alertAcknowledged)
                ? "Yes"
                : shift.claims.some((c) => c.isBackup)
                    ? "No"
                    : "N/A"

            return [
                new Date(shift.date).toLocaleDateString("en-PH"),
                shift.shiftType,
                shift.status,
                assignedSeller,
                actualSellers,
                hasBackup,
                allAcknowledged,
                shift.claims.length.toString(),
            ].map(escape).join(",")
        })

        const csv = [headers.map(escape).join(","), ...rows].join("\n")
        const filename = `shifts-export-${new Date().toISOString().split("T")[0]}.csv`

        return new NextResponse(csv, {
            status: 200,
            headers: {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": `attachment; filename="${filename}"`,
            },
        })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}