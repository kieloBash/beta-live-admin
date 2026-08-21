// features/expenses/hooks/use-expenses.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getExpenses, createExpense, updateExpense, deleteExpense } from "@/features/expenses"
import type { CreateExpenseInput, UpdateExpenseInput } from "@/features/expenses"

const QUERY_KEY = "expenses"

export function useExpenses(saleId: string) {
    return useQuery({
        queryKey: [QUERY_KEY, saleId],
        queryFn: () => getExpenses(saleId),
        enabled: !!saleId,
    })
}

export function useCreateExpense(saleId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: CreateExpenseInput) => createExpense(saleId, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, saleId] })
            queryClient.invalidateQueries({ queryKey: ["sales"] })
        },
    })
}

export function useUpdateExpense(saleId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ expenseId, input }: { expenseId: string; input: UpdateExpenseInput }) =>
            updateExpense(saleId, expenseId, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, saleId] })
        },
    })
}

export function useDeleteExpense(saleId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (expenseId: string) => deleteExpense(saleId, expenseId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, saleId] })
            queryClient.invalidateQueries({ queryKey: ["sales"] })
        },
    })
}