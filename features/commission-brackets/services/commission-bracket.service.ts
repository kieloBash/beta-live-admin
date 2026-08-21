// features/commission-brackets/services/commission-bracket.service.ts

import prisma from "@/lib/prisma"
import type { CreateBracketInput, UpdateBracketInput } from "@/features/commission-brackets/schemas/commission-brackets.schema"

export type BracketRow = {
    id: string
    loAmount: string
    hiAmount: string | null
    rate: string
    cashBonus: string
    sortOrder: number
    createdAt: Date
    updatedAt: Date
}

const BRACKET_SELECT = {
    id: true,
    loAmount: true,
    hiAmount: true,
    rate: true,
    cashBonus: true,
    sortOrder: true,
    createdAt: true,
    updatedAt: true,
} as const

export async function getBrackets(): Promise<BracketRow[]> {
    return prisma.commissionBracket.findMany({
        select: BRACKET_SELECT,
        orderBy: { sortOrder: "asc" },
    }) as unknown as BracketRow[]
}

export async function createBracket(input: CreateBracketInput): Promise<BracketRow> {
    return prisma.commissionBracket.create({
        data: input,
        select: BRACKET_SELECT,
    }) as unknown as BracketRow
}

export async function updateBracket(id: string, input: UpdateBracketInput): Promise<BracketRow> {
    const existing = await prisma.commissionBracket.findUnique({ where: { id } })
    if (!existing) throw new Error("Bracket not found")
    return prisma.commissionBracket.update({
        where: { id },
        data: input,
        select: BRACKET_SELECT,
    }) as unknown as BracketRow
}

export async function deleteBracket(id: string): Promise<void> {
    const existing = await prisma.commissionBracket.findUnique({ where: { id } })
    if (!existing) throw new Error("Bracket not found")
    await prisma.commissionBracket.delete({ where: { id } })
}

/**
 * Given an average sales per shift, find the matching commission bracket.
 * Returns the rate and cash bonus for that bracket.
 */
export async function findBracketForAvgSales(avgSalesPerShift: number): Promise<{
    rate: number
    cashBonus: number
    bracket: BracketRow | null
}> {
    const brackets = await getBrackets()

    const matched = brackets.find((b) => {
        const lo = Number(b.loAmount)
        const hi = b.hiAmount !== null ? Number(b.hiAmount) : Infinity
        return avgSalesPerShift >= lo && avgSalesPerShift < hi
    })

    if (!matched) return { rate: 0, cashBonus: 0, bracket: null }
    return {
        rate: Number(matched.rate),
        cashBonus: Number(matched.cashBonus),
        bracket: matched,
    }
}