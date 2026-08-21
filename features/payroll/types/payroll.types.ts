// features/payroll/types/payroll.types.ts

export type PayrollEntry = {
    seller: {
        id: string
        name: string
        username: string
        commissionRate: string | null
    }
    shiftsWorked: number
    itemsSold: number
    totalRevenue: number
    totalCommission: number
    sales: {
        id: string
        date: string
        shiftType: string
        totalAmount: string
        commissionAmount: string | null
    }[]
}

export type PayrollSummary = {
    dateFrom: string
    dateTo: string
    entries: PayrollEntry[]
    grandTotalRevenue: number
    grandTotalCommission: number
}