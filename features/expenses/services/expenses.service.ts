// features/expenses/services/expenses.service.ts

import api from "@/lib/axios"
import type { ExpenseRow } from "@/features/expenses"
import type { CreateExpenseInput, UpdateExpenseInput } from "@/features/expenses"

export async function getExpenses(saleId: string): Promise<ExpenseRow[]> {
    const { data } = await api.get<{ data: ExpenseRow[] }>(`/sales/${saleId}/expenses`)
    return data.data
}

export async function createExpense(saleId: string, input: CreateExpenseInput): Promise<ExpenseRow> {
    const { data } = await api.post<{ data: ExpenseRow }>(`/sales/${saleId}/expenses`, input)
    return data.data
}

export async function updateExpense(saleId: string, expenseId: string, input: UpdateExpenseInput): Promise<ExpenseRow> {
    const { data } = await api.patch<{ data: ExpenseRow }>(`/sales/${saleId}/expenses/${expenseId}`, input)
    return data.data
}

export async function deleteExpense(saleId: string, expenseId: string): Promise<void> {
    await api.delete(`/sales/${saleId}/expenses/${expenseId}`)
}