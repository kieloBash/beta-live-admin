// app/api/buyers/duplicates/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import prisma from "@/lib/prisma"
import { Role } from "@/app/generated/prisma/client"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])

        const pairs = await prisma.$queryRaw<
            Array<{ id1: string; name1: string; id2: string; name2: string; similarity: number }>
        >`
      SELECT
        a.id AS id1, a.name AS name1,
        b.id AS id2, b.name AS name2,
        similarity(a.name, b.name) AS similarity
      FROM "Buyer" a
      JOIN "Buyer" b ON a.id < b.id
      WHERE similarity(a.name, b.name) > 0.4
      ORDER BY similarity DESC
      LIMIT 100
    `

        const buyerMap = new Map<string, { id: string; name: string }>()
        const adjacency = new Map<string, Set<string>>()

        for (const pair of pairs) {
            buyerMap.set(pair.id1, { id: pair.id1, name: pair.name1 })
            buyerMap.set(pair.id2, { id: pair.id2, name: pair.name2 })
            if (!adjacency.has(pair.id1)) adjacency.set(pair.id1, new Set())
            if (!adjacency.has(pair.id2)) adjacency.set(pair.id2, new Set())
            adjacency.get(pair.id1)!.add(pair.id2)
            adjacency.get(pair.id2)!.add(pair.id1)
        }

        // BFS connected components
        const visited = new Set<string>()
        const clusters: { id: string; name: string }[][] = []

        for (const id of buyerMap.keys()) {
            if (visited.has(id)) continue
            const cluster: { id: string; name: string }[] = []
            const queue = [id]
            while (queue.length > 0) {
                const current = queue.shift()!
                if (visited.has(current)) continue
                visited.add(current)
                cluster.push(buyerMap.get(current)!)
                for (const neighbor of adjacency.get(current) ?? []) {
                    if (!visited.has(neighbor)) queue.push(neighbor)
                }
            }
            if (cluster.length > 1) clusters.push(cluster)
        }

        // Enrich with sale count
        const enriched = await Promise.all(
            clusters.map(async (cluster) =>
                Promise.all(
                    cluster.map(async (buyer) => {
                        const saleCount = await prisma.sale.count({
                            where: { buyerId: buyer.id, isVoided: false },
                        })
                        return { ...buyer, saleCount }
                    })
                )
            )
        )

        return NextResponse.json({ data: enriched }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { keepBuyerId, deleteId } = await request.json()

        if (!keepBuyerId || !deleteId)
            return NextResponse.json({ error: "keepBuyerId and deleteId are required" }, { status: 400 })
        if (keepBuyerId === deleteId)
            return NextResponse.json({ error: "Cannot merge a buyer with itself" }, { status: 400 })

        const [keepBuyer, deleteBuyer] = await Promise.all([
            prisma.buyer.findUnique({ where: { id: keepBuyerId } }),
            prisma.buyer.findUnique({ where: { id: deleteId } }),
        ])

        if (!keepBuyer || !deleteBuyer)
            return NextResponse.json({ error: "One or both buyers not found" }, { status: 404 })

        // Reassign sales — handle unique constraint (shiftClaimId, buyerId)
        const salesToReassign = await prisma.sale.findMany({
            where: { buyerId: deleteId },
            select: { id: true, shiftClaimId: true },
        })

        for (const sale of salesToReassign) {
            const conflict = await prisma.sale.findFirst({
                where: { shiftClaimId: sale.shiftClaimId, buyerId: keepBuyerId },
            })

            if (conflict) {
                // Merge items into the existing sale
                await prisma.saleItem.updateMany({ where: { saleId: sale.id }, data: { saleId: conflict.id } })
                await prisma.saleExpense.deleteMany({ where: { saleId: sale.id } })
                await prisma.appliedBundle.deleteMany({ where: { saleId: sale.id } })
                await prisma.sale.delete({ where: { id: sale.id } })
            } else {
                await prisma.sale.update({ where: { id: sale.id }, data: { buyerId: keepBuyerId } })
            }
        }

        // Merge tags (avoid duplicates)
        const existingTagIds = new Set(
            (await prisma.buyerTagAssignment.findMany({ where: { buyerId: keepBuyerId }, select: { tagId: true } }))
                .map((t) => t.tagId)
        )
        const tagsToMove = await prisma.buyerTagAssignment.findMany({ where: { buyerId: deleteId } })
        for (const tag of tagsToMove) {
            if (!existingTagIds.has(tag.tagId)) {
                await prisma.buyerTagAssignment.create({ data: { buyerId: keepBuyerId, tagId: tag.tagId } })
            }
        }

        await prisma.buyer.delete({ where: { id: deleteId } })

        return NextResponse.json(
            { data: { message: `Merged "${deleteBuyer.name}" into "${keepBuyer.name}"` } },
            { status: 200 }
        )
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}