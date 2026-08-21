// features/buyers/types/buyers.types.ts

import type { BuyerTagRow } from "@/features/buyer-tags"

export type BuyerRow = {
    id: string
    name: string
    isBlocked: boolean
    createdAt: string
    updatedAt: string
}

export type BuyerWithTags = BuyerRow & {
    tagAssignments: {
        id: string
        tag: BuyerTagRow
    }[]
}

export type SimilarBuyer = {
    id: string
    name: string
    similarity: number
}