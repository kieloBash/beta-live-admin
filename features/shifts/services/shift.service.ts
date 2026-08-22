// features/shifts/services/shift.service.ts

import { ShiftClaimStatus, ShiftStatus } from "@/app/generated/prisma/enums"
import type {
    BulkCreateShiftsInput,
    ClaimShiftInput,
    UpdateShiftInput,
} from "@/features/shifts/schemas/shifts.schema"
import prisma from "@/lib/prisma"
import { isShiftExpired, manilaBusinessDate } from "@/lib/utils/timezone"

const SHIFT_SELECT = {
    id: true,
    date: true,
    shiftType: true,
    status: true,
    assignedSellerId: true,
    assignedSeller: {
        select: { id: true, name: true, username: true },
    },
    claims: {
        select: {
            id: true,
            shiftId: true,
            sellerId: true,
            isBackup: true,
            alertAcknowledged: true,
            status: true,
            seller: {
                select: { id: true, name: true, username: true },
            },
            createdAt: true,
            updatedAt: true,
        },
        orderBy: { createdAt: "asc" as const },
    },
    createdAt: true,
    updatedAt: true,
} as const

/**
 * Auto-completes a shift if it is older than 7 days.
 * Called lazily on every shift read.
 */
async function autoCompleteIfExpired(shiftId: string, shiftDate: Date) {
    if (isShiftExpired(shiftDate)) {
        await prisma.shift.update({
            where: { id: shiftId },
            data: { status: ShiftStatus.COMPLETED },
        })
        await prisma.shiftClaim.updateMany({
            where: { shiftId, status: ShiftClaimStatus.ACTIVE },
            data: { status: ShiftClaimStatus.COMPLETED },
        })
    }
}

export async function getShifts(params?: {
    weekStart?: string
    sellerId?: string
}) {
    const where: Record<string, unknown> = {}

    if (params?.weekStart) {
        const start = new Date(params.weekStart)
        const end = new Date(start)
        end.setUTCDate(start.getUTCDate() + 7)
        where.date = { gte: start, lt: end }
    }

    if (params?.sellerId) {
        where.OR = [
            { assignedSellerId: params.sellerId },
            { claims: { some: { sellerId: params.sellerId } } },
        ]
    }

    const shifts = await prisma.shift.findMany({
        where,
        select: SHIFT_SELECT,
        orderBy: [{ date: "asc" }, { shiftType: "asc" }],
    })

    // Lazy auto-complete expired shifts
    // for (const shift of shifts) {
    //     if (shift.status !== ShiftStatus.COMPLETED) {
    //         await autoCompleteIfExpired(shift.id, shift.date)
    //     }
    // }

    return shifts
}

export async function getShiftById(id: string) {
    const shift = await prisma.shift.findUnique({
        where: { id },
        select: SHIFT_SELECT,
    })

    if (!shift) throw new Error("Shift not found")

    // if (shift.status !== ShiftStatus.COMPLETED) {
    //     await autoCompleteIfExpired(shift.id, shift.date)
    // }

    return prisma.shift.findUnique({ where: { id }, select: SHIFT_SELECT })
}

export async function bulkCreateShifts(input: BulkCreateShiftsInput) {
    const results = []

    for (const block of input.blocks) {
        const date = manilaBusinessDate(new Date(block.date))

        const shift = await prisma.shift.upsert({
            where: {
                date_shiftType: {
                    date,
                    shiftType: block.shiftType,
                },
            },
            update: {
                assignedSellerId: block.assignedSellerId ?? null,
            },
            create: {
                date,
                shiftType: block.shiftType,
                status: ShiftStatus.OPEN,
                assignedSellerId: block.assignedSellerId ?? null,
            },
            select: SHIFT_SELECT,
        })

        results.push(shift)
    }

    return results
}

export async function updateShift(id: string, input: UpdateShiftInput) {
    const existing = await prisma.shift.findUnique({ where: { id } })
    if (!existing) throw new Error("Shift not found")

    return prisma.shift.update({
        where: { id },
        data: {
            ...(input.assignedSellerId !== undefined && {
                assignedSellerId: input.assignedSellerId,
            }),
            ...(input.status && { status: input.status }),
        },
        select: SHIFT_SELECT,
    })
}

export async function claimShift(shiftId: string, input: ClaimShiftInput) {
    const shift = await prisma.shift.findUnique({
        where: { id: shiftId },
        select: { ...SHIFT_SELECT },
    })

    if (!shift) throw new Error("Shift not found")

    if (shift.status === ShiftStatus.COMPLETED) {
        throw new Error("This shift is already completed and cannot be claimed")
    }

    if (isShiftExpired(shift.date)) {
        throw new Error("This shift has expired and cannot be claimed")
    }

    // Determine if this is a backup claim
    const isBackup =
        shift.assignedSellerId === null ||
        shift.assignedSellerId !== input.sellerId

    // Upsert the claim — seller can only have one claim per shift
    const claim = await prisma.shiftClaim.upsert({
        where: {
            shiftId_sellerId: {
                shiftId,
                sellerId: input.sellerId,
            },
        },
        update: { status: ShiftClaimStatus.ACTIVE },
        create: {
            shiftId,
            sellerId: input.sellerId,
            isBackup,
            alertAcknowledged: false,
            status: ShiftClaimStatus.ACTIVE,
        },
        select: {
            id: true,
            shiftId: true,
            sellerId: true,
            isBackup: true,
            alertAcknowledged: true,
            status: true,
            seller: { select: { id: true, name: true, username: true } },
            createdAt: true,
            updatedAt: true,
        },
    })

    // Activate shift if still OPEN
    if (shift.status === ShiftStatus.OPEN) {
        await prisma.shift.update({
            where: { id: shiftId },
            data: { status: ShiftStatus.ACTIVE },
        })
    }

    return claim
}

export async function completeClaim(shiftId: string, claimId: string) {
    const claim = await prisma.shiftClaim.findFirst({
        where: { id: claimId, shiftId },
    })
    if (!claim) throw new Error("Shift claim not found")

    return prisma.shiftClaim.update({
        where: { id: claimId },
        data: { status: ShiftClaimStatus.COMPLETED },
        select: {
            id: true,
            shiftId: true,
            sellerId: true,
            isBackup: true,
            alertAcknowledged: true,
            status: true,
            seller: { select: { id: true, name: true, username: true } },
            createdAt: true,
            updatedAt: true,
        },
    })
}

export async function acknowledgeAlert(shiftId: string, claimId: string) {
    const claim = await prisma.shiftClaim.findFirst({
        where: { id: claimId, shiftId },
    })
    if (!claim) throw new Error("Shift claim not found")

    return prisma.shiftClaim.update({
        where: { id: claimId },
        data: { alertAcknowledged: true },
        select: { id: true, alertAcknowledged: true },
    })
}

export async function getUnacknowledgedAlertCount(): Promise<number> {
    return prisma.shiftClaim.count({
        where: {
            isBackup: true,
            alertAcknowledged: false,
        },
    })
}

export async function removeClaim(shiftId: string, claimId: string) {
    const claim = await prisma.shiftClaim.findFirst({
        where: { id: claimId, shiftId },
    })
    if (!claim) throw new Error("Shift claim not found")

    await prisma.shiftClaim.delete({ where: { id: claimId } })

    // If no more active claims, revert shift to OPEN
    const remainingClaims = await prisma.shiftClaim.count({
        where: { shiftId, status: ShiftClaimStatus.ACTIVE },
    })

    if (remainingClaims === 0) {
        await prisma.shift.update({
            where: { id: shiftId },
            data: { status: ShiftStatus.OPEN },
        })
    }
}