// features/sales/components/sale-card.tsx

"use client"

import { useState } from "react"
import type { SaleRow } from "@/features/sales"
import { FreebieCounter } from "./freebie-counter"
import { VoidSaleDialog } from "./void-sale-dialog"
import { CopyMessageButton } from "./copy-message-button"
import { ExpenseSection } from "@/features/expenses/components/expense-section"
import { ItemStatusBadge } from "@/features/items/components/item-status-badge"
import { Button } from "@/components/ui/button"
import { ChevronDownIcon, ChevronUpIcon, Trash2Icon } from "lucide-react"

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

type Props = {
    sale: SaleRow
    showVoid?: boolean
}

export function SaleCard({ sale, showVoid }: Props) {
    const [expanded, setExpanded] = useState(false)
    const [showVoidDialog, setShowVoidDialog] = useState(false)

    const bundledSaleItemIds = new Set(
        sale.appliedBundles.flatMap((b) => b.items.map((i) => i.saleItemId))
    )

    return (
        <div className="border border-border">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3">
                <div>
                    <p className="text-sm font-semibold text-foreground">
                        {sale.buyer.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        {SHIFT_TYPE_LABELS[sale.shiftClaim.shift.shiftType]} ·{" "}
                        {sale.shiftClaim.seller.name} ·{" "}
                        {new Date(sale.shiftClaim.shift.date).toLocaleDateString("en-PH")}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="text-right">
                        <p className="text-sm font-bold text-foreground">
                            ₱{Number(sale.totalAmount).toLocaleString("en-PH")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {sale.saleItems.length} item{sale.saleItems.length !== 1 ? "s" : ""}
                            {sale.freebieCount > 0 && ` · ${sale.freebieCount} freebie${sale.freebieCount !== 1 ? "s" : ""}`}
                        </p>
                    </div>
                    <CopyMessageButton sale={sale} />
                    {showVoid && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => setShowVoidDialog(true)}
                        >
                            <Trash2Icon className="w-4 h-4" />
                        </Button>
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setExpanded(!expanded)}
                    >
                        {expanded ? (
                            <ChevronUpIcon className="w-4 h-4" />
                        ) : (
                            <ChevronDownIcon className="w-4 h-4" />
                        )}
                    </Button>
                </div>
            </div>

            {/* Expanded details */}
            {expanded && (
                <div className="border-t border-border">
                    {/* Items */}
                    <div className="divide-y divide-border">
                        {/* Bundles first */}
                        {sale.appliedBundles.map((bundle) => (
                            <div key={bundle.id} className="px-4 py-2 bg-muted/20">
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-medium text-foreground">
                                        Bundle:{" "}
                                        {bundle.bundlePrice.componentPrices
                                            .map((p) => `₱${Number(p).toLocaleString("en-PH")}`)
                                            .join(" & ")}
                                    </p>
                                    <p className="text-xs font-semibold">
                                        ₱{Number(bundle.bundleTotal).toLocaleString("en-PH")}
                                        {Number(bundle.pfDiscount) > 0 && (
                                            <span className="text-muted-foreground font-normal ml-1">
                                                (PF -₱{Number(bundle.pfDiscount).toLocaleString("en-PH")})
                                            </span>
                                        )}
                                    </p>
                                </div>
                                {bundle.items.map((bi) => (
                                    <div
                                        key={bi.id}
                                        className="flex items-center justify-between mt-1 pl-2"
                                    >
                                        <p className="text-xs text-muted-foreground">
                                            ₱{Number(bi.saleItem.priceAtSale).toLocaleString("en-PH")}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ))}

                        {/* Unbundled items */}
                        {sale.saleItems
                            .filter((si) => !bundledSaleItemIds.has(si.id))
                            .map((si) => (
                                <div
                                    key={si.id}
                                    className="px-4 py-2 flex items-center justify-between"
                                >
                                    <div>
                                        <p className="text-xs text-foreground">
                                            ₱{Number(si.priceAtSale).toLocaleString("en-PH")}
                                            {si.paymentType === "PREPAID" && (
                                                <span className="ml-1 text-primary text-xs">PF</span>
                                            )}
                                        </p>
                                        {Number(si.discountAmount) > 0 && (
                                            <p className="text-xs text-muted-foreground">
                                                -₱{Number(si.discountAmount).toLocaleString("en-PH")} discount
                                            </p>
                                        )}
                                    </div>
                                    <p className="text-xs font-medium text-foreground">
                                        ₱
                                        {(
                                            Number(si.priceAtSale) - Number(si.discountAmount)
                                        ).toLocaleString("en-PH")}
                                    </p>
                                </div>
                            ))}
                    </div>

                    {/* Freebie counter */}
                    <div className="px-4 py-2 border-t border-border">
                        <FreebieCounter sale={sale} />
                    </div>

                    {/* Expenses */}
                    <ExpenseSection saleId={sale.id} totalAmount={Number(sale.totalAmount)} />
                </div>
            )}

            <VoidSaleDialog
                saleId={sale.id}
                buyerName={sale.buyer.name}
                open={showVoidDialog}
                onClose={() => setShowVoidDialog(false)}
            />
        </div>
    )
}