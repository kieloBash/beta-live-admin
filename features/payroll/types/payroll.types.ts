// features/payroll/types/payroll.types.ts

export type PayrollShiftRow = {
    claimId: string
    date: string
    shiftType: string
    revenue: number
    confirmedRevenue: number
    joyJoyRevenue: number
    returnedRevenue: number
    itemCount: number
    confirmedCount: number
}

export type PayrollEntry = {
    seller: {
        id: string
        name: string
        username: string
        commissionRate: string | null
        dailyRate: string | null
    }
    shiftsWorked: number
    itemsSold: number
    confirmedItems: number
    totalRevenue: number
    confirmedRevenue: number
    joyJoyRevenue: number
    returnedRevenue: number
    avgSalesPerShift: number
    basePay: number
    commissionRate: number
    commissionAmount: number
    cashBonus: number
    totalPay: number
    bracketLabel: string
    shifts: PayrollShiftRow[]
}

export type PayrollSummary = {
    dateFrom: string
    dateTo: string
    entries: PayrollEntry[]
    grandTotalRevenue: number
    grandTotalCommission: number
    grandTotalBasePay: number
    grandTotalCashBonus: number
    grandTotalPay: number
}