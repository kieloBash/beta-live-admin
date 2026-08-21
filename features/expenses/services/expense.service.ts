// features/expenses/services/expense.service.ts

import prisma from "@/lib/prisma"
import type { CreateExpenseInput, UpdateExpenseInput } from "@/features/expenses/schemas/expenses.schema"

const EXPENSE_SELECT = {
    id: true,
    saleId: true,
    type: true,
    amount: true,
    note: true,
    createdAt: true,
    updatedAt: true,
} as const

export async function getExpenses(saleId: string) {
    return prisma.saleExpense.findMany({
        where: { saleId },
        select: EXPENSE_SELECT,
        orderBy: { createdAt: "asc" },
    })
}

export async function createExpense(saleId: string, input: CreateExpenseInput) {
    const sale = await prisma.sale.findUnique({ where: { id: saleId } })
    if (!sale) throw new Error("Sale not found")
    if (sale.isVoided) throw new Error("Cannot add expense to a voided sale")

    return prisma.saleExpense.create({
        data: { saleId, ...input },
        select: EXPENSE_SELECT,
    })
}

export async function updateExpense(saleId: string, expenseId: string, input: UpdateExpenseInput) {
    const expense = await prisma.saleExpense.findFirst({
        where: { id: expenseId, saleId },
    })
    if (!expense) throw new Error("Expense not found")

    return prisma.saleExpense.update({
        where: { id: expenseId },
        data: input,
        select: EXPENSE_SELECT,
    })
}

export async function deleteExpense(saleId: string, expenseId: string) {
    const expense = await prisma.saleExpense.findFirst({
        where: { id: expenseId, saleId },
    })
    if (!expense) throw new Error("Expense not found")
    await prisma.saleExpense.delete({ where: { id: expenseId } })
}