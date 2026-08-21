// app/api/sales/[saleId]/expenses/[expenseId]/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { updateExpense, deleteExpense } from "@/features/expenses/services/expense.service"
import { updateExpenseSchema } from "@/features/expenses/schemas/expenses.schema"
import { Role } from "@/app/generated/prisma/client"

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ saleId: string; expenseId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { saleId, expenseId } = await params

        const body = await request.json()
        const parsed = updateExpenseSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
        }

        const expense = await updateExpense(saleId, expenseId, parsed.data)
        return NextResponse.json({ data: expense }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Expense not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ saleId: string; expenseId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { saleId, expenseId } = await params
        await deleteExpense(saleId, expenseId)
        return NextResponse.json({ data: null }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Expense not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}