// app/api/shifts/[shiftId]/summary/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import prisma from "@/lib/prisma"
import { Role } from "@/app/generated/prisma/client"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ shiftId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.ASSISTANT_OWNER])
        const { shiftId } = await params

        const shift = await prisma.shift.findUnique({
            where: { id: shiftId },
            include: {
                assignedSeller: { select: { id: true, name: true, username: true } },
                claims: {
                    include: {
                        seller: { select: { id: true, name: true, username: true } },
                        items: {
                            include: {
                                saleItems: {
                                    include: {
                                        appliedBundleItem: true,
                                    },
                                },
                                category: { select: { name: true } },
                            },
                        },
                        sales: {
                            where: { isVoided: false },
                            include: {
                                buyer: { select: { id: true, name: true } },
                                saleItems: { select: { id: true, priceAtSale: true, discountAmount: true } },
                                appliedBundles: { select: { id: true, bundleTotal: true } },
                                expenses: { select: { id: true, amount: true } },
                            },
                        },
                    },
                },
            },
        })

        if (!shift) {
            return NextResponse.json({ error: "Shift not found" }, { status: 404 })
        }

        // Aggregate per claim
        const claimSummaries = shift.claims.map((claim) => {
            const totalRevenue = claim.sales.reduce((sum, s) => sum + Number(s.totalAmount), 0)
            const totalExpenses = claim.sales.reduce(
                (sum, s) => sum + s.expenses.reduce((es, e) => es + Number(e.amount), 0),
                0
            )
            const netProfit = totalRevenue - totalExpenses
            const itemsByStatus: Record<string, number> = {}
            for (const item of claim.items) {
                itemsByStatus[item.status] = (itemsByStatus[item.status] ?? 0) + 1
            }

            return {
                claim: {
                    id: claim.id,
                    isBackup: claim.isBackup,
                    status: claim.status,
                    seller: claim.seller,
                },
                totalItems: claim.items.length,
                totalSales: claim.sales.length,
                totalRevenue,
                totalExpenses,
                netProfit,
                itemsByStatus,
                buyers: claim.sales.map((s) => ({
                    name: s.buyer.name,
                    total: Number(s.totalAmount),
                })),
            }
        })

        return NextResponse.json({
            data: {
                shift: {
                    id: shift.id,
                    date: shift.date,
                    shiftType: shift.shiftType,
                    status: shift.status,
                    assignedSeller: shift.assignedSeller,
                },
                claims: claimSummaries,
                totals: {
                    totalItems: claimSummaries.reduce((sum, c) => sum + c.totalItems, 0),
                    totalRevenue: claimSummaries.reduce((sum, c) => sum + c.totalRevenue, 0),
                    totalExpenses: claimSummaries.reduce((sum, c) => sum + c.totalExpenses, 0),
                    netProfit: claimSummaries.reduce((sum, c) => sum + c.netProfit, 0),
                },
            },
        }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}