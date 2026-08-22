// features/shifts/utils/seller-colors.ts

// 8 carefully chosen oklch colors that read clearly on white
const SELLER_COLORS = [
    { bg: "oklch(0.95 0.05 142)", border: "oklch(0.65 0.15 142)", text: "oklch(0.35 0.12 142)", label: "teal" },
    { bg: "oklch(0.95 0.06 30)", border: "oklch(0.65 0.18 30)", text: "oklch(0.38 0.14 30)", label: "orange" },
    { bg: "oklch(0.94 0.05 260)", border: "oklch(0.62 0.16 260)", text: "oklch(0.35 0.13 260)", label: "indigo" },
    { bg: "oklch(0.95 0.05 340)", border: "oklch(0.65 0.17 340)", text: "oklch(0.38 0.13 340)", label: "rose" },
    { bg: "oklch(0.95 0.05 190)", border: "oklch(0.63 0.14 190)", text: "oklch(0.36 0.11 190)", label: "cyan" },
    { bg: "oklch(0.95 0.05 85)", border: "oklch(0.65 0.16 85)", text: "oklch(0.40 0.13 85)", label: "lime" },
    { bg: "oklch(0.94 0.05 300)", border: "oklch(0.62 0.18 300)", text: "oklch(0.35 0.14 300)", label: "purple" },
    { bg: "oklch(0.95 0.06 55)", border: "oklch(0.65 0.15 55)", text: "oklch(0.40 0.12 55)", label: "amber" },
] as const

export type SellerColor = typeof SELLER_COLORS[number]

function hashId(id: string): number {
    let hash = 0
    for (let i = 0; i < id.length; i++) {
        hash = (hash + id.charCodeAt(i)) & 0xffff
    }
    return hash % SELLER_COLORS.length
}

export function getSellerColor(sellerId: string): SellerColor {
    return SELLER_COLORS[hashId(sellerId)]
}

// Tailwind-safe inline style helper
export function sellerColorStyles(sellerId: string) {
    const c = getSellerColor(sellerId)
    return {
        borderLeftColor: c.border,
        backgroundColor: c.bg,
        color: c.text,
    }
}

export function sellerBorderStyle(sellerId: string) {
    const c = getSellerColor(sellerId)
    return { borderLeftColor: c.border }
}

export function sellerChipStyle(sellerId: string) {
    const c = getSellerColor(sellerId)
    return {
        backgroundColor: c.bg,
        color: c.text,
        borderColor: c.border,
    }
}