// features/shifts/services/shifts.service.ts

import api from "@/lib/axios"
import type { ShiftRow } from "@/features/shifts"
import type {
    BulkCreateShiftsInput,
    UpdateShiftInput,
    ClaimShiftInput,
} from "@/features/shifts"

export async function getShifts(params?: {
    weekStart?: string
    sellerId?: string
}): Promise<ShiftRow[]> {
    const { data } = await api.get<{ data: ShiftRow[] }>("/shifts", {
        params,
    })
    return data.data
}

export async function getShift(id: string): Promise<ShiftRow> {
    const { data } = await api.get<{ data: ShiftRow }>(`/shifts/${id}`)
    return data.data
}

export async function bulkCreateShifts(
    input: BulkCreateShiftsInput
): Promise<ShiftRow[]> {
    const { data } = await api.post<{ data: ShiftRow[] }>("/shifts/bulk", input)
    return data.data
}

export async function updateShift(
    id: string,
    input: UpdateShiftInput
): Promise<ShiftRow> {
    const { data } = await api.patch<{ data: ShiftRow }>(`/shifts/${id}`, input)
    return data.data
}

export async function claimShift(
    shiftId: string,
    input: ClaimShiftInput
): Promise<ShiftRow> {
    const { data } = await api.post<{ data: ShiftRow }>(
        `/shifts/${shiftId}/claim`,
        input
    )
    return data.data
}

export async function completeClaim(
    shiftId: string,
    claimId: string
): Promise<void> {
    await api.patch(`/shifts/${shiftId}/claims/${claimId}`)
}

export async function acknowledgeAlert(
    shiftId: string,
    claimId: string
): Promise<void> {
    await api.patch(`/shifts/${shiftId}/claims/${claimId}/acknowledge`)
}

export async function getAlertCount(): Promise<number> {
    const { data } = await api.get<{ data: { count: number } }>("/shifts/alerts")
    return data.data.count
}

export async function removeClaim(
    shiftId: string,
    claimId: string
): Promise<void> {
    await api.delete(`/shifts/${shiftId}/claims/${claimId}`)
}