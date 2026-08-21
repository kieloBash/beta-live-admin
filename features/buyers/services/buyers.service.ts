// features/buyers/services/buyers.service.ts

import api from "@/lib/axios"
import type { BuyerWithTags, SimilarBuyer } from "@/features/buyers"
import type { CreateBuyerInput, UpdateBuyerInput, AssignTagInput } from "@/features/buyers"

export async function getBuyers(params?: { search?: string }): Promise<BuyerWithTags[]> {
    const { data } = await api.get<{ data: BuyerWithTags[] }>("/buyers", { params })
    return data.data
}

export async function searchBuyers(search: string): Promise<BuyerWithTags[]> {
    const { data } = await api.get<{ data: BuyerWithTags[] }>("/buyers", {
        params: { search },
    })
    return data.data
}

export async function findSimilarBuyers(name: string): Promise<SimilarBuyer[]> {
    const { data } = await api.get<{ data: SimilarBuyer[] }>("/buyers/similar", {
        params: { name },
    })
    return data.data
}

export async function getBuyer(id: string): Promise<BuyerWithTags> {
    const { data } = await api.get<{ data: BuyerWithTags }>(`/buyers/${id}`)
    return data.data
}

export async function createBuyer(input: CreateBuyerInput): Promise<BuyerWithTags> {
    const { data } = await api.post<{ data: BuyerWithTags }>("/buyers", input)
    return data.data
}

export async function updateBuyer(
    id: string,
    input: UpdateBuyerInput
): Promise<BuyerWithTags> {
    const { data } = await api.patch<{ data: BuyerWithTags }>(`/buyers/${id}`, input)
    return data.data
}

export async function assignTag(
    buyerId: string,
    input: AssignTagInput
): Promise<void> {
    await api.post(`/buyers/${buyerId}/tags`, input)
}

export async function removeTag(
    buyerId: string,
    tagId: string
): Promise<void> {
    await api.delete(`/buyers/${buyerId}/tags/${tagId}`)
}

export async function blockBuyer(id: string): Promise<BuyerWithTags> {
    const { data } = await api.patch<{ data: BuyerWithTags }>(`/buyers/${id}/block`, { action: "block" })
    return data.data
}

export async function unblockBuyer(id: string): Promise<BuyerWithTags> {
    const { data } = await api.patch<{ data: BuyerWithTags }>(`/buyers/${id}/block`, { action: "unblock" })
    return data.data
}