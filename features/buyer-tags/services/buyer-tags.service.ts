// features/buyer-tags/services/buyer-tags.service.ts

import api from "@/lib/axios"
import type { BuyerTagRow } from "@/features/buyer-tags"
import type { CreateBuyerTagInput } from "@/features/buyer-tags"

export async function getBuyerTags(): Promise<BuyerTagRow[]> {
    const { data } = await api.get<{ data: BuyerTagRow[] }>("/buyer-tags")
    return data.data
}

export async function createBuyerTag(input: CreateBuyerTagInput): Promise<BuyerTagRow> {
    const { data } = await api.post<{ data: BuyerTagRow }>("/buyer-tags", input)
    return data.data
}

export async function deleteBuyerTag(id: string): Promise<void> {
    await api.delete(`/buyer-tags/${id}`)
}