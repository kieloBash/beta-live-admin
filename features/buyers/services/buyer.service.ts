// features/buyers/services/buyer.service.ts

import prisma from "@/lib/prisma"
import type { CreateBuyerInput, UpdateBuyerInput } from "@/features/buyers/schemas/buyers.schema"
import type { SimilarBuyer } from "@/features/buyers/types/buyers.types"

const BUYER_SELECT = {
    id: true,
    name: true,
    isBlocked: true,
    createdAt: true,
    updatedAt: true,
} as const

const BUYER_WITH_TAGS_SELECT = {
    id: true,
    name: true,
    isBlocked: true,
    createdAt: true,
    updatedAt: true,
    tagAssignments: {
        select: {
            id: true,
            tag: {
                select: {
                    id: true,
                    name: true,
                    createdAt: true,
                },
            },
        },
    },
} as const

/**
 * Fuzzy search buyers by name using pg_trgm similarity.
 * Returns results ordered by similarity score descending.
 * Falls back to icontains search if no search term provided.
 */
export async function searchBuyers(search?: string) {
    if (!search || search.trim().length === 0) {
        return prisma.buyer.findMany({
            select: BUYER_WITH_TAGS_SELECT,
            orderBy: { name: "asc" },
            take: 50,
        })
    }

    // Use pg_trgm similarity for fuzzy matching
    const results = await prisma.$queryRaw<
        Array<{ id: string; name: string; createdAt: Date; updatedAt: Date; similarity: number; isBlocked: boolean }>
    >`
    SELECT id, name, "createdAt", "updatedAt", "isBlocked",
           similarity(name, ${search}) AS similarity
    FROM "Buyer"
    WHERE similarity(name, ${search}) > 0.1
       OR name ILIKE ${"%" + search + "%"}
    ORDER BY similarity DESC, name ASC
    LIMIT 20
  `

    return results.map((r) => ({
        id: r.id,
        name: r.name,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        similarity: r.similarity,
        isBlocked: r.isBlocked,
        tagAssignments: [] as { id: string; tag: { id: string; name: string; createdAt: Date } }[],
    }))
}

/**
 * Find buyers with similar names for duplicate warning (Option C).
 * Returns buyers with similarity > 0.3 to the given name.
 */
export async function findSimilarBuyers(name: string): Promise<SimilarBuyer[]> {
    const results = await prisma.$queryRaw<
        Array<{ id: string; name: string; similarity: number }>
    >`
    SELECT id, name, similarity(name, ${name}) AS similarity
    FROM "Buyer"
    WHERE similarity(name, ${name}) > 0.3
    ORDER BY similarity DESC
    LIMIT 5
  `

    return results.map((r) => ({
        id: r.id,
        name: r.name,
        similarity: r.similarity,
    }))
}

export async function getBuyers() {
    return prisma.buyer.findMany({
        select: BUYER_WITH_TAGS_SELECT,
        orderBy: { name: "asc" },
    })
}

export async function getBuyerById(id: string) {
    const buyer = await prisma.buyer.findUnique({
        where: { id },
        select: BUYER_WITH_TAGS_SELECT,
    })

    if (!buyer) throw new Error("Buyer not found")
    return buyer
}

export async function createBuyer(input: CreateBuyerInput) {
    return prisma.buyer.create({
        data: { name: input.name },
        select: BUYER_SELECT,
    })
}

export async function updateBuyer(id: string, input: UpdateBuyerInput) {
    const existing = await prisma.buyer.findUnique({ where: { id } })
    if (!existing) throw new Error("Buyer not found")

    return prisma.buyer.update({
        where: { id },
        data: { name: input.name },
        select: BUYER_SELECT,
    })
}

export async function assignTag(buyerId: string, tagId: string) {
    const buyer = await prisma.buyer.findUnique({ where: { id: buyerId } })
    if (!buyer) throw new Error("Buyer not found")

    const tag = await prisma.buyerTag.findUnique({ where: { id: tagId } })
    if (!tag) throw new Error("Tag not found")

    // upsert to avoid duplicate assignment errors
    return prisma.buyerTagAssignment.upsert({
        where: { buyerId_tagId: { buyerId, tagId } },
        update: {},
        create: { buyerId, tagId },
        select: { id: true, tag: { select: { id: true, name: true, createdAt: true } } },
    })
}

export async function removeTag(buyerId: string, tagId: string) {
    const assignment = await prisma.buyerTagAssignment.findUnique({
        where: { buyerId_tagId: { buyerId, tagId } },
    })
    if (!assignment) throw new Error("Tag assignment not found")

    await prisma.buyerTagAssignment.delete({
        where: { buyerId_tagId: { buyerId, tagId } },
    })
}

export async function blockBuyer(id: string) {
    const existing = await prisma.buyer.findUnique({ where: { id } })
    if (!existing) throw new Error("Buyer not found")

    return prisma.buyer.update({
        where: { id },
        data: { isBlocked: true },
        select: BUYER_WITH_TAGS_SELECT,
    })
}

export async function unblockBuyer(id: string) {
    const existing = await prisma.buyer.findUnique({ where: { id } })
    if (!existing) throw new Error("Buyer not found")

    return prisma.buyer.update({
        where: { id },
        data: { isBlocked: false },
        select: BUYER_WITH_TAGS_SELECT,
    })
}