// features/items/components/bulk-summary.tsx

"use client"

import type { BulkBuyerEntry } from "@/features/items/schemas/bulk-entry.schema"
import { useSettings } from "@/features/settings"

type Props = {
    entries: (BulkBuyerEntry & { buyerName: string })[]
    onSubmit: () => void
    isSubmitting: boolean
}

export function BulkSummary({ entries, onSubmit, isSubmitting }: Props) {
    const { data: settings } = useSettings()
    const freebieThreshold = settings?.freebie_threshold ?? 800

    const allItems = entries.flatMap((e) => e.items)
    const totalItems = allItems.length
    const totalRevenue = allItems.reduce((sum, item) => {
        return sum + item.price - (item.paymentType === "PREPAID" ? item.discountAmount : 0)
    }, 0)

    const buyerSummaries = entries.map((entry) => {
        const total = entry.items.reduce((sum, item) => {
            return sum + item.price - (item.paymentType === "PREPAID" ? item.discountAmount : 0)
        }, 0)
        const freebies = Math.floor(total / freebieThreshold)
        return {
            buyerName: entry.buyerName,
            itemCount: entry.items.length,
            total,
            freebies,
        }
    })

    if (totalItems === 0) {
        return (
            <div className="border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Add items to see summary
            </div>
        )
    }

    return (
        <div className="border border-border">
            {/* Header */}
            <div className="px-4 py-3 border-b border-border bg-muted/30">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                    Summary
                </p>
            </div>

            {/* Per-buyer breakdown */}
            <div className="divide-y divide-border">
                {buyerSummaries.map((buyer) => (
                    <div key={buyer.buyerName} className="px-4 py-3">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium text-foreground truncate">
                                {buyer.buyerName}
                            </p>
                            <p className="text-sm font-bold text-foreground ml-2 shrink-0">
                                ₱{buyer.total.toLocaleString("en-PH")}
                            </p>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span>{buyer.itemCount} item{buyer.itemCount !== 1 ? "s" : ""}</span>
                            {buyer.freebies > 0 && (
                                <span className="text-primary font-medium">
                                    🎁 {buyer.freebies} freebie{buyer.freebies !== 1 ? "s" : ""}
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Grand totals */}
            <div className="border-t border-border px-4 py-3 bg-muted/20 space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Total items</span>
                    <span className="font-medium text-foreground">{totalItems}</span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Total buyers</span>
                    <span className="font-medium text-foreground">{entries.length}</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-1 border-t border-border mt-1">
                    <span className="text-foreground">Total revenue</span>
                    <span className="text-primary">
                        ₱{totalRevenue.toLocaleString("en-PH")}
                    </span>
                </div>
            </div>

            {/* Submit */}
            <div className="px-4 py-3 border-t border-border">
                <button
                    type="button"
                    onClick={onSubmit}
                    disabled={isSubmitting || totalItems === 0}
                    className="w-full py-2.5 px-4 bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                >
                    {isSubmitting
                        ? "Submitting…"
                        : `Submit ${totalItems} item${totalItems !== 1 ? "s" : ""}`}
                </button>
            </div>
        </div>
    )
}