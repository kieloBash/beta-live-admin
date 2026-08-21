// lib/copy-message.ts

import type { SaleRow } from "@/features/sales"

const PLATFORM_LABELS: Record<string, string> = {
    SHOPEE: "Shopee",
    TIKTOK: "TikTok",
    FACEBOOK: "Facebook",
    OTHER: "Other",
}

const SHIFT_TYPE_LABELS: Record<string, string> = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
}

type SaleItemWithItem = {
    id: string
    saleId: string
    itemId: string
    priceAtSale: string
    paymentType: string
    discountAmount: string
    item?: {
        name?: string
        platform?: string
        category?: { name: string }
    }
    createdAt: string
}

type AppliedBundleWithItems = {
    id: string
    bundleTotal: string
    pfDiscount: string
    bundlePrice: { componentPrices: string[] }
    items: {
        id: string
        saleItemId: string
        saleItem: {
            id: string
            itemId: string
            priceAtSale: string
            paymentType: string
            discountAmount: string
        }
    }[]
}

function getItemName(si: SaleItemWithItem): string {
    return si.item?.name ?? si.item?.category?.name ?? "Item"
}

function formatPrice(price: number): string {
    return `₱${price.toLocaleString("en-PH")}`
}

/**
 * [items] — name + net price + PF note if applicable
 * Example:
 *   • Tops — ₱199
 *   • Dresses — ₱299 (PF -₱50)
 *   • Bundle (₱199 & ₱199) → ₱350
 *       - Tops
 *       - Bottoms
 */
function buildItemsDefault(sale: SaleRow): string {
    const saleItems = sale.saleItems as unknown as SaleItemWithItem[]
    const bundles = sale.appliedBundles as unknown as AppliedBundleWithItems[]
    const bundledSaleItemIds = new Set(bundles.flatMap((b) => b.items.map((i) => i.saleItemId)))

    const lines: string[] = []

    for (const bundle of bundles) {
        const prices = bundle.bundlePrice.componentPrices
            .map((p) => formatPrice(Number(p)))
            .join(" & ")
        const total = Number(bundle.bundleTotal)
        const pf = Number(bundle.pfDiscount)
        const pfNote = pf > 0 ? ` (PF -${formatPrice(pf)})` : ""
        lines.push(`• Bundle (${prices}) → ${formatPrice(total)}${pfNote}`)
        for (const bi of bundle.items) {
            const si = saleItems.find((s) => s.id === bi.saleItemId)
            if (si) lines.push(`    - ${getItemName(si)}`)
        }
    }

    for (const si of saleItems) {
        if (bundledSaleItemIds.has(si.id)) continue
        const price = Number(si.priceAtSale)
        const discount = Number(si.discountAmount)
        const net = price - discount
        const pfNote = si.paymentType === "PREPAID" && discount > 0
            ? ` (PF -${formatPrice(discount)})`
            : ""
        lines.push(`• ${getItemName(si)} — ${formatPrice(net)}${pfNote}`)
    }

    return lines.join("\n")
}

/**
 * [items_simple] — just name and price, no payment details
 * Example:
 *   • Tops — ₱199
 *   • Dresses — ₱299
 *   • Bundle (₱199 & ₱199) → ₱350
 *       - Tops
 *       - Bottoms
 */
function buildItemsSimple(sale: SaleRow): string {
    const saleItems = sale.saleItems as unknown as SaleItemWithItem[]
    const bundles = sale.appliedBundles as unknown as AppliedBundleWithItems[]
    const bundledSaleItemIds = new Set(bundles.flatMap((b) => b.items.map((i) => i.saleItemId)))

    const lines: string[] = []

    for (const bundle of bundles) {
        const prices = bundle.bundlePrice.componentPrices
            .map((p) => formatPrice(Number(p)))
            .join(" & ")
        lines.push(`• Bundle (${prices}) → ${formatPrice(Number(bundle.bundleTotal))}`)
        for (const bi of bundle.items) {
            const si = saleItems.find((s) => s.id === bi.saleItemId)
            if (si) lines.push(`    - ${getItemName(si)}`)
        }
    }

    for (const si of saleItems) {
        if (bundledSaleItemIds.has(si.id)) continue
        const price = Number(si.priceAtSale)
        const discount = Number(si.discountAmount)
        lines.push(`• ${getItemName(si)} — ${formatPrice(price - discount)}`)
    }

    return lines.join("\n")
}

/**
 * [items_detailed] — name, original price, net price, payment type, discount per item
 * Example:
 *   • Tops — ₱199 [COD]
 *   • Dresses — ₱349 → ₱299 [PF, -₱50]
 *   • Bundle (₱199 & ₱199) → ₱350 [COD]
 *       - Tops — ₱199
 *       - Bottoms — ₱199
 */
function buildItemsDetailed(sale: SaleRow): string {
    const saleItems = sale.saleItems as unknown as SaleItemWithItem[]
    const bundles = sale.appliedBundles as unknown as AppliedBundleWithItems[]
    const bundledSaleItemIds = new Set(bundles.flatMap((b) => b.items.map((i) => i.saleItemId)))

    const lines: string[] = []

    for (const bundle of bundles) {
        const prices = bundle.bundlePrice.componentPrices
            .map((p) => formatPrice(Number(p)))
            .join(" & ")
        const total = Number(bundle.bundleTotal)
        const pf = Number(bundle.pfDiscount)
        const paymentLabel = pf > 0 ? `PF, -${formatPrice(pf)}` : "COD"
        lines.push(`• Bundle (${prices}) → ${formatPrice(total)} [${paymentLabel}]`)
        for (const bi of bundle.items) {
            const si = saleItems.find((s) => s.id === bi.saleItemId)
            if (si) {
                lines.push(`    - ${getItemName(si)} — ${formatPrice(Number(si.priceAtSale))}`)
            }
        }
    }

    for (const si of saleItems) {
        if (bundledSaleItemIds.has(si.id)) continue
        const price = Number(si.priceAtSale)
        const discount = Number(si.discountAmount)
        const net = price - discount
        const isPF = si.paymentType === "PREPAID"

        let priceDisplay = formatPrice(price)
        if (isPF && discount > 0) {
            priceDisplay = `${formatPrice(price)} → ${formatPrice(net)}`
        }

        const paymentLabel = isPF
            ? discount > 0 ? `PF, -${formatPrice(discount)}` : "PF"
            : "COD"

        lines.push(`• ${getItemName(si)} — ${priceDisplay} [${paymentLabel}]`)
    }

    return lines.join("\n")
}

/**
 * Renders a copy message template with real sale data.
 *
 * Available placeholders:
 * [buyer]          — buyer name
 * [items]          — items with net price + PF note, bundles grouped
 * [items_simple]   — items with price only, no payment details
 * [items_detailed] — items with original price → net, payment type, discount per line
 * [total]          — formatted total amount
 * [freebies]       — freebie count
 * [payment]        — dominant payment type (COD / Payment First / Mixed)
 * [platform]       — platform(s)
 * [shift]          — shift type
 * [date]           — business date
 * [seller]         — seller name
 */
export function renderCopyMessage(template: string, sale: SaleRow): string {
    const saleItems = sale.saleItems as unknown as SaleItemWithItem[]

    // Payment type summary
    const paymentTypes = new Set(saleItems.map((si) => si.paymentType))
    const payment = paymentTypes.size === 1
        ? paymentTypes.has("PREPAID") ? "Payment First" : "COD"
        : "Mixed (COD & Payment First)"

    // Platforms
    const platforms = [...new Set(
        saleItems.map((si) => PLATFORM_LABELS[si.item?.platform ?? ""] ?? "Other")
    )]

    // Date
    const date = new Date(sale.shiftClaim.shift.date).toLocaleDateString("en-PH", {
        month: "long", day: "numeric", year: "numeric",
    })

    const substitutions: Record<string, string> = {
        "[buyer]": sale.buyer.name,
        "[items_simple]": buildItemsSimple(sale),
        "[items_detailed]": buildItemsDetailed(sale),
        "[items]": buildItemsDefault(sale),
        "[total]": formatPrice(Number(sale.totalAmount)),
        "[freebies]": sale.freebieCount === 0
            ? "0 freebies"
            : `${sale.freebieCount} freebie${sale.freebieCount !== 1 ? "s" : ""}`,
        "[payment]": payment,
        "[platform]": platforms.join(", "),
        "[shift]": SHIFT_TYPE_LABELS[sale.shiftClaim.shift.shiftType] ?? sale.shiftClaim.shift.shiftType,
        "[date]": date,
        "[seller]": sale.shiftClaim.seller.name,
    }

    // Replace longer placeholders first to avoid partial matches
    let message = template
    for (const [placeholder, value] of Object.entries(substitutions)) {
        message = message.replaceAll(placeholder, value)
    }

    return message
}

/**
 * Sample sale for template preview in settings page.
 */
export const SAMPLE_SALE_PREVIEW = {
    buyer: { name: "Maria Santos" },
    totalAmount: "1097",
    freebieCount: 1,
    manualFreebieBonus: 0,
    isVoided: false,
    shiftClaim: {
        seller: { name: "Ana Reyes", username: "ana_reyes" },
        shift: { date: new Date().toISOString(), shiftType: "MORNING" },
    },
    saleItems: [
        {
            id: "si1",
            saleId: "s1",
            itemId: "i1",
            paymentType: "COD",
            priceAtSale: "249",
            discountAmount: "0",
            item: { name: "Tops", platform: "SHOPEE", category: { name: "Tops" } },
            createdAt: new Date().toISOString(),
        },
        {
            id: "si2",
            saleId: "s1",
            itemId: "i2",
            paymentType: "PREPAID",
            priceAtSale: "349",
            discountAmount: "50",
            item: { name: "Dresses", platform: "SHOPEE", category: { name: "Dresses" } },
            createdAt: new Date().toISOString(),
        },
        {
            id: "si3",
            saleId: "s1",
            itemId: "i3",
            paymentType: "COD",
            priceAtSale: "199",
            discountAmount: "0",
            item: { name: "Tops", platform: "SHOPEE", category: { name: "Tops" } },
            createdAt: new Date().toISOString(),
        },
        {
            id: "si4",
            saleId: "s1",
            itemId: "i4",
            paymentType: "COD",
            priceAtSale: "299",
            discountAmount: "0",
            item: { name: "Bottoms", platform: "SHOPEE", category: { name: "Bottoms" } },
            createdAt: new Date().toISOString(),
        },
    ],
    appliedBundles: [
        {
            id: "ab1",
            saleId: "s1",
            bundlePriceId: "bp1",
            bundleTotal: "350",
            pfDiscount: "0",
            bundlePrice: { id: "bp1", componentPrices: ["199", "299"] },
            items: [
                {
                    id: "abi1",
                    saleItemId: "si3",
                    saleItem: { id: "si3", saleId: "s1", itemId: "i3", priceAtSale: "199", paymentType: "COD", discountAmount: "0", createdAt: new Date().toISOString() },
                },
                {
                    id: "abi2",
                    saleItemId: "si4",
                    saleItem: { id: "si4", saleId: "s1", itemId: "i4", priceAtSale: "299", paymentType: "COD", discountAmount: "0", createdAt: new Date().toISOString() },
                },
            ],
            createdAt: new Date().toISOString(),
        },
    ],
} as unknown as SaleRow