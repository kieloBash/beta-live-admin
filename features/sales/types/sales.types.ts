// features/sales/types/sales.types.ts

import type { SaleItemRow } from "@/features/items"

export type AppliedBundleRow = {
    id: string
    saleId: string
    bundlePriceId: string
    bundleTotal: string
    pfDiscount: string
    bundlePrice: {
        id: string
        componentPrices: string[]
        label: string
    }
    items: {
        id: string
        saleItemId: string
        saleItem: SaleItemRow
    }[]
    createdAt: string
}

export type SaleRow = {
    id: string
    shiftClaimId: string
    buyerId: string
    totalAmount: string
    freebieCount: number
    manualFreebieBonus: number
    isVoided: boolean
    buyer: { id: string; name: string }
    shiftClaim: {
        id: string
        seller: { id: string; name: string; username: string }
        shift: { date: string; shiftType: string }
    }
    saleItems: SaleItemRow[]
    appliedBundles: AppliedBundleRow[]
    createdAt: string
    updatedAt: string
}