// features/shifts/types/shifts.types.ts


export type ShiftClaimRow = {
    id: string
    shiftId: string
    sellerId: string
    isBackup: boolean
    alertAcknowledged: boolean
    status: "ACTIVE" | "COMPLETED"
    seller: {
        id: string
        name: string
        username: string
    }
    createdAt: string
    updatedAt: string
}

export type ShiftRow = {
    id: string
    date: string
    shiftType: "MORNING" | "AFTERNOON" | "EVENING"
    status: "OPEN" | "ACTIVE" | "COMPLETED"
    assignedSellerId: string | null
    assignedSeller: {
        id: string
        name: string
        username: string
    } | null
    claims: ShiftClaimRow[]
    createdAt: string
    updatedAt: string
}

export type WeeklyShiftGrid = {
    weekStart: string
    days: {
        date: string
        label: string
        shifts: {
            MORNING: ShiftRow | null
            AFTERNOON: ShiftRow | null
            EVENING: ShiftRow | null
        }
    }[]
}