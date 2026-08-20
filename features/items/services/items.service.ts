// features/items/services/items.service.ts

import api from "@/lib/axios"
import type { ItemRow } from "@/features/items"
import type {
    AddItemInput,
    AddBundleInput,
    UpdateItemStatusInput,
    BulkUpdateItemStatusInput,
    ReAddItemInput,
} from "@/features/items"

export async function getItems(params?: {
    shiftClaimId?: string
    sellerId?: string
    status?: string
    search?: string
    buyerSearch?: string
}): Promise<ItemRow[]> {
    const { data } = await api.get<{ data: ItemRow[] }>("/items", { params })
    return data.data
}

export async function getItem(id: string): Promise<ItemRow> {
    const { data } = await api.get<{ data: ItemRow }>(`/items/${id}`)
    return data.data
}

export async function addItem(input: AddItemInput): Promise<ItemRow> {
    const { data } = await api.post<{ data: ItemRow }>("/items", input)
    return data.data
}

export async function addBundle(input: AddBundleInput): Promise<void> {
    await api.post("/items/bundle", input)
}

export async function updateItemStatus(
    id: string,
    input: UpdateItemStatusInput
): Promise<ItemRow> {
    const { data } = await api.patch<{ data: ItemRow }>(
        `/items/${id}/status`,
        input
    )
    return data.data
}

export async function bulkUpdateItemStatus(
    input: BulkUpdateItemStatusInput
): Promise<void> {
    await api.patch("/items/bulk-status", input)
}

export async function reAddItem(
    id: string,
    input: ReAddItemInput
): Promise<ItemRow> {
    const { data } = await api.post<{ data: ItemRow }>(
        `/items/${id}/re-add`,
        input
    )
    return data.data
}