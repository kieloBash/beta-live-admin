// features/sales/services/sales.service.ts

import api from "@/lib/axios"
import type { SaleRow } from "@/features/sales"
import type { UpdateSaleInput } from "@/features/sales"

export async function getSales(params?: {
    shiftClaimId?: string
    sellerId?: string
    buyerId?: string
}): Promise<SaleRow[]> {
    const { data } = await api.get<{ data: SaleRow[] }>("/sales", { params })
    return data.data
}

export async function getSale(id: string): Promise<SaleRow> {
    const { data } = await api.get<{ data: SaleRow }>(`/sales/${id}`)
    return data.data
}

export async function updateSale(
    id: string,
    input: UpdateSaleInput
): Promise<SaleRow> {
    const { data } = await api.patch<{ data: SaleRow }>(`/sales/${id}`, input)
    return data.data
}

export async function voidSale(id: string): Promise<SaleRow> {
    const { data } = await api.patch<{ data: SaleRow }>(`/sales/${id}/void`, {})
    return data.data
}

export async function getBuyerSales(buyerId: string): Promise<SaleRow[]> {
    const { data } = await api.get<{ data: SaleRow[] }>(
        `/buyers/${buyerId}/sales`
    )
    return data.data
}