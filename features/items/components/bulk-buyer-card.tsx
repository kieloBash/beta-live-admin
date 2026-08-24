// features/items/components/bulk-buyer-card.tsx

"use client"

import type { BulkItemRow } from "@/features/items/schemas/bulk-entry.schema"
import { useRef, useState } from "react"

import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { BundlePriceRow } from "@/features/bundle-prices"
import { CategoryWithQuickPrices } from "@/features/categories"
import { cn } from "@/lib/utils"
import { PackageIcon, PlusIcon, XIcon } from "lucide-react"

const PLATFORMS = [
    { value: "SHOPEE", label: "Shopee" },
    { value: "TIKTOK", label: "TikTok" },
    { value: "FACEBOOK", label: "Facebook" },
    { value: "OTHER", label: "Other" },
]

type ItemChip = BulkItemRow & {
    id: string
    categoryName: string
    isBundle?: boolean
    bundleLabel?: string
}

type Props = {
    buyerId: string
    buyerName: string
    isBlocked: boolean
    categories: CategoryWithQuickPrices[]
    bundles: BundlePriceRow[]
    defaultPlatform: string
    defaultPfDiscount: number
    onRemoveBuyer: () => void
    onItemsChange: (items: BulkItemRow[]) => void
    onPlatformChange: (platform: string) => void
}

function generateId() {
    return Math.random().toString(36).slice(2, 9)
}

export function BulkBuyerCard({
    buyerName,
    isBlocked,
    categories,
    bundles,
    defaultPlatform,
    defaultPfDiscount,
    onRemoveBuyer,
    onItemsChange,
    onPlatformChange,
}: Props) {
    const [chips, setChips] = useState<ItemChip[]>([])
    const [categoryId, setCategoryId] = useState("")
    const [price, setPrice] = useState("")
    const [platform, setPlatform] = useState(defaultPlatform)
    const [paymentType, setPaymentType] = useState<"COD" | "PREPAID">("COD")
    const [discount, setDiscount] = useState(defaultPfDiscount)
    const [mode, setMode] = useState<"single" | "bundle">("single")
    const [bundleId, setBundleId] = useState("")
    const [bundleCategoryIds, setBundleCategoryIds] = useState<string[]>([])
    const priceInputRef = useRef<HTMLInputElement>(null)

    const selectedCategory = categories.find((c) => c.id === categoryId)
    const selectedBundle = bundles.find((b) => b.id === bundleId)

    function syncItems(newChips: ItemChip[]) {
        setChips(newChips)
        onItemsChange(
            newChips.map((chip) => ({
                categoryId: chip.categoryId,
                price: chip.price,
                platform: chip.platform,
                paymentType: chip.paymentType,
                discountAmount: chip.discountAmount,
                notes: chip.notes,
            }))
        )
    }

    function handleCategorySelect(id: string) {
        setCategoryId(id)
        const cat = categories.find((c) => c.id === id)
        if (cat?.quickPrices[0]) {
            setPrice(String(Number(cat.quickPrices[0].price)))
        } else {
            setPrice("")
        }
        priceInputRef.current?.focus()
    }

    function handlePlatformChange(val: string) {
        setPlatform(val)
        onPlatformChange(val)
    }

    function addSingleItem() {
        if (!categoryId || !price) return
        const cat = categories.find((c) => c.id === categoryId)
        const newChip: ItemChip = {
            id: generateId(),
            categoryId,
            categoryName: cat?.name ?? "Item",
            price: parseFloat(price),
            platform: platform as any,
            paymentType,
            discountAmount: paymentType === "PREPAID" ? discount : 0,
        }
        const newChips = [...chips, newChip]
        syncItems(newChips)
        // Reset for next item — keep platform and payment type
        // setCategoryId("")
        // setPrice("")
    }

    function addBundle() {
        if (!selectedBundle) return
        const prices = selectedBundle.componentPrices as unknown as number[]
        if (bundleCategoryIds.filter(Boolean).length !== prices.length) return

        const newChips: ItemChip[] = []
        for (let i = 0; i < prices.length; i++) {
            const cat = categories.find((c) => c.id === bundleCategoryIds[i])
            const pfD = paymentType === "PREPAID" ? Number(selectedBundle.pfDiscount) / prices.length : 0
            newChips.push({
                id: generateId(),
                categoryId: bundleCategoryIds[i],
                categoryName: cat?.name ?? "Item",
                price: Number(prices[i]),
                platform: platform as any,
                paymentType,
                discountAmount: 0,
                isBundle: true,
                bundleLabel: `Bundle (${prices.map((p) => `₱${p}`).join(" & ")}) → ₱${paymentType === "PREPAID"
                    ? Number(selectedBundle.bundleTotal) - Number(selectedBundle.pfDiscount)
                    : Number(selectedBundle.bundleTotal)
                    }`,
            })
        }

        // Mark first chip of bundle with label (for display)
        newChips[0].bundleLabel = newChips[0].bundleLabel

        const allChips = [...chips, ...newChips]
        syncItems(allChips)
        setBundleId("")
        setBundleCategoryIds([])
    }

    function removeChip(id: string) {
        syncItems(chips.filter((c) => c.id !== id))
    }

    function handleKeyDown(e: React.KeyboardEvent) {
        if (e.key === "Enter") {
            e.preventDefault()
            if (mode === "single") addSingleItem()
            else addBundle()
        }
    }

    // Group bundle chips for display
    const bundleGroups = new Map<string, ItemChip[]>()
    const nonBundleChips: ItemChip[] = []

    for (const chip of chips) {
        if (chip.isBundle && chip.bundleLabel) {
            const key = chip.bundleLabel
            if (!bundleGroups.has(key)) bundleGroups.set(key, [])
            bundleGroups.get(key)!.push(chip)
        } else {
            nonBundleChips.push(chip)
        }
    }

    return (
        <div className={cn(
            "border rounded-none",
            isBlocked ? "border-destructive/40 bg-destructive/5" : "border-border"
        )}>
            {/* Buyer header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/20">
                <div className="flex items-center gap-2">
                    <p className="font-semibold text-foreground text-sm">{buyerName}</p>
                    {isBlocked && (
                        <span className="text-xs text-destructive border border-destructive/30 px-1.5 py-0.5">
                            Blocked
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                        {chips.length} item{chips.length !== 1 ? "s" : ""}
                    </span>
                    <button
                        type="button"
                        onClick={onRemoveBuyer}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                        <XIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Item chips */}
            {chips.length > 0 && (
                <div className="px-4 py-2.5 flex flex-wrap gap-1.5 border-b border-border">
                    {/* Bundle groups */}
                    {Array.from(bundleGroups.entries()).map(([label, bundleChips]) => (
                        <div key={label} className="flex items-center gap-1 bg-primary/10 border border-primary/20 px-2 py-1">
                            <PackageIcon className="w-3 h-3 text-primary shrink-0" />
                            <span className="text-xs text-primary font-medium">{label}</span>
                            <div className="flex gap-0.5 ml-1">
                                {bundleChips.map((chip) => (
                                    <span key={chip.id} className="text-xs text-muted-foreground">
                                        {chip.categoryName}
                                    </span>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={() => bundleChips.forEach((c) => removeChip(c.id))}
                                className="ml-1 text-muted-foreground hover:text-destructive"
                            >
                                <XIcon className="w-3 h-3" />
                            </button>
                        </div>
                    ))}

                    {/* Single item chips */}
                    {nonBundleChips.map((chip) => (
                        <div
                            key={chip.id}
                            className="flex items-center gap-1.5 bg-muted/40 border border-border px-2 py-1 text-xs"
                        >
                            <span className="font-medium text-foreground">{chip.categoryName}</span>
                            <span className="text-muted-foreground">
                                ₱{(chip.price - chip.discountAmount).toLocaleString("en-PH")}
                            </span>
                            {chip.paymentType === "PREPAID" && chip.discountAmount > 0 && (
                                <span className="text-primary text-[10px]">PF</span>
                            )}
                            <button
                                type="button"
                                onClick={() => removeChip(chip.id)}
                                className="text-muted-foreground hover:text-destructive"
                            >
                                <XIcon className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Input area */}
            <div className="px-4 py-3 space-y-2">
                {/* Mode toggle */}
                <div className="flex gap-1 mb-2">
                    <button
                        type="button"
                        onClick={() => setMode("single")}
                        className={cn(
                            "text-xs px-3 py-1 border transition-colors",
                            mode === "single"
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border text-muted-foreground hover:border-primary/50"
                        )}
                    >
                        Single item
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("bundle")}
                        className={cn(
                            "text-xs px-3 py-1 border transition-colors",
                            mode === "bundle"
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border text-muted-foreground hover:border-primary/50"
                        )}
                    >
                        Bundle
                    </button>
                </div>

                {mode === "single" ? (
                    <div className="flex gap-1.5 flex-wrap">
                        {/* Category */}
                        <Select value={categoryId} onValueChange={(e) => handleCategorySelect(e!)}>
                            <SelectTrigger className="w-32 h-8 text-xs">
                                <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map((c) => (
                                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Quick prices */}
                        {selectedCategory && selectedCategory.quickPrices.length > 0 && (
                            <div className="flex gap-1 flex-wrap">
                                {selectedCategory.quickPrices.map((qp) => (
                                    <button
                                        key={qp.id}
                                        type="button"
                                        onClick={() => setPrice(String(Number(qp.price)))}
                                        className={cn(
                                            "text-xs px-2 py-1 border transition-colors h-8",
                                            price === String(Number(qp.price))
                                                ? "border-primary bg-primary/10 text-primary"
                                                : "border-border text-muted-foreground hover:border-primary/50"
                                        )}
                                    >
                                        ₱{Number(qp.price)}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Manual price */}
                        <Input
                            ref={priceInputRef}
                            type="number"
                            placeholder="Price"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="w-24 h-8 text-xs"
                        />

                        {/* Platform */}
                        <Select value={platform} onValueChange={(e) => handlePlatformChange(e!)}>
                            <SelectTrigger className="w-24 h-8 text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {PLATFORMS.map((p) => (
                                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Payment */}
                        <Select
                            value={paymentType}
                            onValueChange={(v) => setPaymentType(v as "COD" | "PREPAID")}
                        >
                            <SelectTrigger className="w-20 h-8 text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="COD">COD</SelectItem>
                                <SelectItem value="PREPAID">PF</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Discount — only for PF */}
                        {paymentType === "PREPAID" && (
                            <Input
                                type="number"
                                placeholder="Disc."
                                value={discount}
                                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                                className="w-16 h-8 text-xs"
                            />
                        )}

                        {/* Add button */}
                        <button
                            type="button"
                            onClick={addSingleItem}
                            disabled={!categoryId || !price}
                            className="h-8 w-8 flex items-center justify-center border border-primary text-primary hover:bg-primary/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            <PlusIcon className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    /* Bundle mode */
                    <div className="space-y-2">
                        <Select value={bundleId} onValueChange={(id) => {
                            setBundleId(id!)
                            const b = bundles.find((b) => b.id === id)
                            const prices = b?.componentPrices as unknown as number[]
                            if (prices) setBundleCategoryIds(new Array(prices.length).fill(""))
                        }}>
                            <SelectTrigger className="h-8 text-xs">
                                <SelectValue placeholder="Select bundle…" />
                            </SelectTrigger>
                            <SelectContent>
                                {bundles.map((b) => {
                                    const prices = b.componentPrices as unknown as number[]
                                    return (
                                        <SelectItem key={b.id} value={b.id}>
                                            {prices.map((p) => `₱${p}`).join(" & ")} → ₱{Number(b.bundleTotal)}
                                        </SelectItem>
                                    )
                                })}
                            </SelectContent>
                        </Select>

                        {selectedBundle && (
                            <div className="flex gap-1.5 flex-wrap">
                                {(selectedBundle.componentPrices as unknown as number[]).map((price, i) => (
                                    <Select
                                        key={i}
                                        value={bundleCategoryIds[i] ?? ""}
                                        onValueChange={(val: any) => {
                                            const next = [...bundleCategoryIds]
                                            next[i] = val
                                            setBundleCategoryIds(next)
                                        }}
                                    >
                                        <SelectTrigger className="w-28 h-8 text-xs">
                                            <SelectValue placeholder={`₱${price}`} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map((c) => (
                                                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                ))}

                                <Select value={platform} onValueChange={(e) => handlePlatformChange(e!)}>
                                    <SelectTrigger className="w-24 h-8 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {PLATFORMS.map((p) => (
                                            <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={paymentType}
                                    onValueChange={(v) => setPaymentType(v as "COD" | "PREPAID")}
                                >
                                    <SelectTrigger className="w-20 h-8 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="COD">COD</SelectItem>
                                        <SelectItem value="PREPAID">PF</SelectItem>
                                    </SelectContent>
                                </Select>

                                <button
                                    type="button"
                                    onClick={addBundle}
                                    disabled={bundleCategoryIds.filter(Boolean).length !== (selectedBundle.componentPrices as unknown as number[]).length}
                                    className="h-8 w-8 flex items-center justify-center border border-primary text-primary hover:bg-primary/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <PlusIcon className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}