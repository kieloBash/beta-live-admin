// features/sales/services/sales.service.ts

import api from "@/lib/axios"
import type { SaleRow } from "@/features/sales"
import type { UpdateSaleInput } from "@/features/sales"

export type SaleParams = {
    shiftClaimId?: string
    sellerId?: string
    buyerId?: string
    dateFrom?: string
    dateTo?: string
    itemStatus?: string
}

export type SalesSummary = {
    totalRevenue: number
    totalItems: number
    totalFreebies: number
    totalSales: number
}

export type TopSeller = {
    id: string
    name: string
    username: string
    totalRevenue: number
    totalItems: number
    platforms: Record<string, number>
}

export async function getSales(params?: SaleParams): Promise<SaleRow[]> {
    const { data } = await api.get<{ data: SaleRow[] }>("/sales", { params })
    return data.data
}

export async function getSalesSummary(params?: Omit<SaleParams, "shiftClaimId" | "buyerId">): Promise<SalesSummary> {
    const { data } = await api.get<{ data: SalesSummary }>("/sales/summary", { params })
    return data.data
}

export async function getTopSellers(params?: Omit<SaleParams, "shiftClaimId" | "buyerId" | "sellerId">): Promise<TopSeller[]> {
    const { data } = await api.get<{ data: TopSeller[] }>("/sales/top-sellers", { params })
    return data.data
}

export async function exportSalesCSV(params?: Omit<SaleParams, "shiftClaimId" | "buyerId">): Promise<void> {
    const response = await api.get("/sales/export", {
        params,
        responseType: "blob",
    })
    const url = URL.createObjectURL(new Blob([response.data], { type: "text/csv" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `sales-export-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
}

export async function getSale(id: string): Promise<SaleRow> {
    const { data } = await api.get<{ data: SaleRow }>(`/sales/${id}`)
    return data.data
}

export async function updateSale(id: string, input: UpdateSaleInput): Promise<SaleRow> {
    const { data } = await api.patch<{ data: SaleRow }>(`/sales/${id}`, input)
    return data.data
}

export async function voidSale(id: string): Promise<SaleRow> {
    const { data } = await api.patch<{ data: SaleRow }>(`/sales/${id}/void`, {})
    return data.data
}

export async function getBuyerSales(buyerId: string): Promise<SaleRow[]> {
    const { data } = await api.get<{ data: SaleRow[] }>(`/buyers/${buyerId}/sales`)
    return data.data
}