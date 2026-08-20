// features/bundle-prices/services/bundle-prices.service.ts

import api from "@/lib/axios"
import type { BundlePriceRow } from "@/features/bundle-prices"
import type {
    CreateBundlePriceInput,
    UpdateBundlePriceInput,
} from "@/features/bundle-prices"

export async function getBundlePrices(): Promise<BundlePriceRow[]> {
    const { data } = await api.get<{ data: BundlePriceRow[] }>("/bundle-prices")
    return data.data
}

export async function createBundlePrice(
    input: CreateBundlePriceInput
): Promise<BundlePriceRow> {
    const { data } = await api.post<{ data: BundlePriceRow }>("/bundle-prices", input)
    return data.data
}

export async function updateBundlePrice(
    id: string,
    input: UpdateBundlePriceInput
): Promise<BundlePriceRow> {
    const { data } = await api.patch<{ data: BundlePriceRow }>(
        `/bundle-prices/${id}`,
        input
    )
    return data.data
}

export async function deleteBundlePrice(id: string): Promise<void> {
    await api.delete(`/bundle-prices/${id}`)
}