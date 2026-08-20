// features/bundle-prices/types/bundle-prices.types.ts

export type BundlePriceRow = {
    id: string
    componentPrices: string[] // Decimal[] comes back as string[] from Prisma JSON
    bundleTotal: string
    pfDiscount: string
    label: string             // derived: e.g. "259 & 299"
    createdAt: string
    updatedAt: string
}