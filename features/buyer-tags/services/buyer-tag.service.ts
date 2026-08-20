// features/buyer-tags/services/buyer-tag.service.ts

import prisma from "@/lib/prisma"
import type { CreateBuyerTagInput } from "@/features/buyer-tags/schemas/buyer-tags.schema"

const TAG_SELECT = {
    id: true,
    name: true,
    createdAt: true,
} as const

export async function getBuyerTags() {
    return prisma.buyerTag.findMany({
        select: TAG_SELECT,
        orderBy: { name: "asc" },
    })
}

export async function createBuyerTag(input: CreateBuyerTagInput) {
    const existing = await prisma.buyerTag.findUnique({
        where: { name: input.name },
    })
    if (existing) throw new Error("A tag with this name already exists")

    return prisma.buyerTag.create({
        data: { name: input.name },
        select: TAG_SELECT,
    })
}

export async function deleteBuyerTag(id: string) {
    const existing = await prisma.buyerTag.findUnique({ where: { id } })
    if (!existing) throw new Error("Tag not found")

    await prisma.buyerTag.delete({ where: { id } })
}