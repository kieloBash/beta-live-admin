// app/api/sales/[saleId]/expenses/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import { getExpenses, createExpense } from "@/features/expenses/services/expense.service"
import { createExpenseSchema } from "@/features/expenses/schemas/expenses.schema"
import { Role } from "@/app/generated/prisma/client"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ saleId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { saleId } = await params
        const expenses = await getExpenses(saleId)
        return NextResponse.json({ data: expenses }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ saleId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])
        const { saleId } = await params

        const body = await request.json()
        const parsed = createExpenseSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
        }

        const expense = await createExpense(saleId, parsed.data)
        return NextResponse.json({ data: expense }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}