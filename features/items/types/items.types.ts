// features/items/types/items.types.ts

export type SaleItemRow = {
    id: string
    saleId: string
    itemId: string
    priceAtSale: string
    paymentType: "COD" | "PREPAID"
    discountAmount: string
    sale?: {
        buyer: { id: string; name: string } | null
    }
    appliedBundleItem?: {
        id: string
        appliedBundleId: string
        appliedBundle: {
            id: string
            bundleTotal: string
            pfDiscount: string
            bundlePrice: {
                componentPrices: string[]
            }
        }
    } | null
    createdAt: string
}

export type ItemRow = {
    id: string
    name: string
    categoryId: string
    category: { id: string; name: string }
    platform: "SHOPEE" | "TIKTOK" | "FACEBOOK" | "OTHER"
    status: "PENDING" | "COMPLETED" | "SOLD_CONFIRMED" | "JOYJOY" | "RETURNED_TO_SELLER"
    photoUrl: string | null
    shiftClaimId: string
    shiftClaim: {
        id: string
        seller: { id: string; name: string; username: string }
        shift: { date: string; shiftType: string }
    }
    saleItems: SaleItemRow[]
    createdAt: string
    updatedAt: string
    notes?: string
}