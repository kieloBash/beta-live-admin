"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import type { SaleRow } from "@/features/sales"
import { FreebieCounter } from "./freebie-counter"
import { VoidSaleDialog } from "./void-sale-dialog"
import { CopyMessageButton } from "./copy-message-button"
import { ExpenseSection } from "@/features/expenses/components/expense-section"
import { cn } from "@/lib/utils"
import {
    ChevronDownIcon,
    GiftIcon,
    PackageIcon,
    LayersIcon,
    UserIcon,
    BanIcon,
} from "lucide-react"

// ── constants ────────────────────────────────────────────────────────────────

const PLATFORM_LABELS: Record<string, string> = {
    SHOPEE: "Shopee",
    TIKTOK: "TikTok",
    FACEBOOK: "Facebook",
    OTHER: "Other",
}

const PLATFORM_COLORS: Record<string, string> = {
    SHOPEE: "text-orange-600 bg-orange-50",
    TIKTOK: "text-slate-700 bg-slate-100",
    FACEBOOK: "text-blue-600 bg-blue-50",
    OTHER: "text-[oklch(0.553_0.013_58.071)] bg-[oklch(0.985_0.001_106.423)]",
}

const STATUS_CONFIG: Record<string, { label: string; dot: string; text: string }> = {
    PENDING: { label: "Pending", dot: "bg-[oklch(0.923_0.003_48.717)]", text: "text-[oklch(0.553_0.013_58.071)]" },
    COMPLETED: { label: "For recon", dot: "bg-blue-400", text: "text-blue-600" },
    SOLD_CONFIRMED: { label: "Confirmed", dot: "bg-emerald-400", text: "text-emerald-600" },
    JOYJOY: { label: "JoyJoy", dot: "bg-amber-400", text: "text-amber-600" },
    RETURNED_TO_SELLER: { label: "Returned", dot: "bg-red-400", text: "text-red-500" },
}

// ── types ────────────────────────────────────────────────────────────────────

type Props = {
    sale: SaleRow
    showVoid?: boolean
}

// ── helpers ──────────────────────────────────────────────────────────────────

function fmt(val: string | number) {
    return Number(val).toLocaleString("en-PH")
}

// ── sub-components ───────────────────────────────────────────────────────────

function StatusDot({ status }: { status: string }) {
    const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.PENDING
    return (
        <span className="flex items-center gap-1">
            <span className={cn("size-1.5 rounded-full shrink-0", cfg.dot)} />
            <span className={cn("text-[9px] font-semibold tracking-wide uppercase", cfg.text)}>
                {cfg.label}
            </span>
        </span>
    )
}

function PlatformChip({ platform }: { platform: string }) {
    const colors = PLATFORM_COLORS[platform] ?? PLATFORM_COLORS.OTHER
    return (
        <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 tracking-wide", colors)}>
            {PLATFORM_LABELS[platform] ?? platform}
        </span>
    )
}

// ── main component ───────────────────────────────────────────────────────────

export function SaleCard({ sale, showVoid }: Props) {
    const [expanded, setExpanded] = useState(false)
    const [showVoidDialog, setShowVoidDialog] = useState(false)

    const bundledSaleItemIds = new Set(
        sale.appliedBundles.flatMap((b) => b.items.map((i) => i.saleItemId))
    )
    const unbundledItems = sale.saleItems.filter((si) => !bundledSaleItemIds.has(si.id))
    const itemCount = sale.saleItems.length
    const isVoided = sale.isVoided

    // Collect all unique platforms across items
    const platforms = [...new Set(
        sale.saleItems
            .map((si) => (si as any).item?.platform)
            .filter(Boolean)
    )]

    return (
        <>
            <motion.div
                layout
                className={cn(
                    "border overflow-hidden transition-colors duration-200",
                    isVoided
                        ? "border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)] opacity-60"
                        : "border-[oklch(0.923_0.003_48.717)] bg-white"
                )}
            >
                {/* Voided banner */}
                {isVoided && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-destructive/5 border-b border-destructive/10">
                        <BanIcon size={11} className="text-destructive" />
                        <span className="text-[10px] font-semibold tracking-widest uppercase text-destructive">
                            Voided
                        </span>
                    </div>
                )}

                {/* Header — always visible, tappable */}
                <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    className="w-full text-left"
                >
                    <div className="flex items-start gap-3 px-4 py-3.5">
                        {/* Buyer avatar */}
                        <div className="flex size-8 shrink-0 items-center justify-center bg-[oklch(0.518_0.253_323.949/0.08)] mt-0.5">
                            <span className="text-[11px] font-semibold text-[oklch(0.518_0.253_323.949)]">
                                {sale.buyer.name[0]?.toUpperCase() ?? "?"}
                            </span>
                        </div>

                        {/* Main info */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <p className={cn(
                                    "text-sm font-semibold leading-tight",
                                    isVoided
                                        ? "line-through text-[oklch(0.553_0.013_58.071)]"
                                        : "text-[oklch(0.147_0.004_49.25)]"
                                )}>
                                    {sale.buyer.name}
                                </p>
                                {platforms.map((p) => (
                                    <PlatformChip key={p} platform={p} />
                                ))}
                            </div>

                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                    {itemCount} item{itemCount !== 1 ? "s" : ""}
                                </span>
                                {sale.freebieCount > 0 && (
                                    <span className="flex items-center gap-0.5 text-[10px] text-[oklch(0.518_0.253_323.949)]">
                                        <GiftIcon size={9} />
                                        {sale.freebieCount} freebie{sale.freebieCount !== 1 ? "s" : ""}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Total + chevron */}
                        <div className="flex items-center gap-2 shrink-0">
                            <p className={cn(
                                "text-sm font-light tracking-tight",
                                isVoided
                                    ? "line-through text-[oklch(0.553_0.013_58.071)]"
                                    : "text-[oklch(0.147_0.004_49.25)]"
                            )}>
                                ₱{fmt(sale.totalAmount)}
                            </p>
                            <motion.div
                                animate={{ rotate: expanded ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <ChevronDownIcon
                                    size={14}
                                    className="text-[oklch(0.923_0.003_48.717)]"
                                />
                            </motion.div>
                        </div>
                    </div>
                </button>

                {/* Expanded body */}
                <AnimatePresence initial={false}>
                    {expanded && (
                        <motion.div
                            key="body"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
                            className="overflow-hidden"
                        >
                            <div className="border-t border-[oklch(0.923_0.003_48.717)]">

                                {/* Bundle groups */}
                                {sale.appliedBundles.map((bundle) => (
                                    <div
                                        key={bundle.id}
                                        className="px-4 py-3 border-b border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)]"
                                    >
                                        {/* Bundle header */}
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-1.5">
                                                <LayersIcon size={11} className="text-[oklch(0.518_0.253_323.949)]" />
                                                <span className="text-[10px] font-semibold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)]">
                                                    Bundle
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                {Number(bundle.pfDiscount) > 0 && (
                                                    <span className="text-[9px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 font-medium">
                                                        PF −₱{fmt(bundle.pfDiscount)}
                                                    </span>
                                                )}
                                                <span className="text-xs font-semibold text-[oklch(0.147_0.004_49.25)]">
                                                    ₱{fmt(bundle.bundleTotal)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Bundle items */}
                                        <div className="flex flex-col gap-1.5 pl-3 border-l-2 border-[oklch(0.518_0.253_323.949/0.2)]">
                                            {bundle.items.map((bi) => {
                                                const item = (bi.saleItem as any).item
                                                const status = item?.status
                                                return (
                                                    <div key={bi.id} className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <PackageIcon size={10} className="text-[oklch(0.923_0.003_48.717)] shrink-0" />
                                                            <span className="text-xs text-[oklch(0.553_0.013_58.071)] truncate">
                                                                {item?.category?.name ?? item?.name ?? "Item"}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            {status && <StatusDot status={status} />}
                                                            <span className="text-xs text-[oklch(0.553_0.013_58.071)]">
                                                                ₱{fmt(bi.saleItem.priceAtSale)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                ))}

                                {/* Unbundled items */}
                                {unbundledItems.map((si) => {
                                    const item = (si as any).item
                                    const status = item?.status
                                    const netPrice = Number(si.priceAtSale) - Number(si.discountAmount)
                                    const isPF = si.paymentType === "PREPAID"

                                    return (
                                        <div
                                            key={si.id}
                                            className="flex items-center justify-between px-4 py-3 border-b border-[oklch(0.923_0.003_48.717)] last:border-0"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <PackageIcon size={11} className="text-[oklch(0.923_0.003_48.717)] shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="text-xs font-medium text-[oklch(0.147_0.004_49.25)] truncate">
                                                        {item?.category?.name ?? item?.name ?? "Item"}
                                                    </p>
                                                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                                        {status && <StatusDot status={status} />}
                                                        {item?.platform && (
                                                            <PlatformChip platform={item.platform} />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-end shrink-0 gap-0.5">
                                                <span className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                                    ₱{fmt(netPrice)}
                                                </span>
                                                {isPF && Number(si.discountAmount) > 0 && (
                                                    <span className="text-[9px] text-emerald-600 bg-emerald-50 px-1 py-px font-medium">
                                                        PF −₱{fmt(si.discountAmount)}
                                                    </span>
                                                )}
                                                {!isPF && (
                                                    <span className="text-[9px] text-[oklch(0.553_0.013_58.071)]">
                                                        COD
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}

                                {/* Freebie counter */}
                                <div className="px-4 py-3 border-t border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)]">
                                    <FreebieCounter sale={sale} />
                                </div>

                                {/* Expenses */}
                                <ExpenseSection
                                    saleId={sale.id}
                                    totalAmount={Number(sale.totalAmount)}
                                />

                                {/* Action row */}
                                <div className="flex items-center gap-2 px-4 py-3 border-t border-[oklch(0.923_0.003_48.717)]">
                                    <CopyMessageButton sale={sale} />
                                    {showVoid && !isVoided && (
                                        <button
                                            type="button"
                                            onClick={() => setShowVoidDialog(true)}
                                            className="ml-auto flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase text-[oklch(0.553_0.013_58.071)] hover:text-destructive transition-colors px-2 py-1.5"
                                        >
                                            <BanIcon size={11} />
                                            Void
                                        </button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            <VoidSaleDialog
                saleId={sale.id}
                buyerName={sale.buyer.name}
                open={showVoidDialog}
                onClose={() => setShowVoidDialog(false)}
            />
        </>
    )
}