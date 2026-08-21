// features/expenses/types/expenses.types.ts

export type ExpenseRow = {
    id: string
    saleId: string
    type: "PLATFORM_FEE" | "SHIPPING" | "OTHER"
    amount: string
    note: string | null
    createdAt: string
    updatedAt: string
}

export const EXPENSE_TYPE_LABELS: Record<string, string> = {
    PLATFORM_FEE: "Platform fee",
    SHIPPING: "Shipping",
    OTHER: "Other",
}