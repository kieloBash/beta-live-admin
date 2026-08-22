"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useUpdateItemStatus, useBulkUpdateItemStatus } from "@/features/items"
import { useSettings } from "@/features/settings"
import type { ItemRow } from "@/features/items"
import { ItemStatusBadge, STATUS_CONFIG } from "./item-status-badge"
import { cn } from "@/lib/utils"
import axios from "axios"
import {
    CheckIcon,
    XIcon,
    UndoIcon,
    AlertTriangleIcon,
    LayersIcon,
    ImageIcon,
    XCircleIcon,
} from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

// ── constants ─────────────────────────────────────────────────────────────────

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

type ReconcileStatus = "SOLD_CONFIRMED" | "JOYJOY" | "RETURNED_TO_SELLER"

const RECONCILE_ACTIONS: {
    status: ReconcileStatus
    label: string
    shortLabel: string
    icon: React.ElementType
    className: string
    confirmClass: string
}[] = [
        {
            status: "SOLD_CONFIRMED",
            label: "Sold Confirmed",
            shortLabel: "SC",
            icon: CheckIcon,
            className: "text-emerald-600 border-emerald-200 bg-emerald-50 hover:bg-emerald-100",
            confirmClass: "text-emerald-700",
        },
        {
            status: "JOYJOY",
            label: "JoyJoy",
            shortLabel: "JJ",
            icon: XCircleIcon,
            className: "text-amber-600 border-amber-200 bg-amber-50 hover:bg-amber-100",
            confirmClass: "text-amber-700",
        },
        {
            status: "RETURNED_TO_SELLER",
            label: "Returned",
            shortLabel: "RTS",
            icon: UndoIcon,
            className: "text-red-600 border-red-200 bg-red-50 hover:bg-red-100",
            confirmClass: "text-red-700",
        },
    ]

// ── types ─────────────────────────────────────────────────────────────────────

type Props = { items: ItemRow[] }

type RowGroup =
    | { type: "single"; item: ItemRow }
    | {
        type: "bundle"
        bundleId: string
        bundleTotal: string
        pfDiscount: string
        label: string
        buyerName: string
        items: ItemRow[]
    }

// ── helpers ───────────────────────────────────────────────────────────────────

function buildRowGroups(items: ItemRow[]): RowGroup[] {
    const groups: RowGroup[] = []
    const bundleMap = new Map<string, RowGroup & { type: "bundle" }>()

    for (const item of items) {
        const saleItem = item.saleItems[0]
        const bundleItem = saleItem?.appliedBundleItem

        if (bundleItem) {
            const bundleId = bundleItem.appliedBundleId
            if (!bundleMap.has(bundleId)) {
                const prices = bundleItem.appliedBundle.bundlePrice.componentPrices
                const label = prices.map(p => `₱${Number(p).toLocaleString("en-PH")}`).join(" & ")
                const group: RowGroup & { type: "bundle" } = {
                    type: "bundle",
                    bundleId,
                    bundleTotal: bundleItem.appliedBundle.bundleTotal,
                    pfDiscount: bundleItem.appliedBundle.pfDiscount,
                    label,
                    buyerName: saleItem?.sale?.buyer?.name ?? "—",
                    items: [],
                }
                bundleMap.set(bundleId, group)
                groups.push(group)
            }
            bundleMap.get(bundleId)!.items.push(item)
        } else {
            groups.push({ type: "single", item })
        }
    }

    return groups
}

function getDaysAging(createdAt: string): number {
    return Math.floor((Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24))
}

function getErrorMessage(error: unknown): string | null {
    if (!error) return null
    if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
    if (error instanceof Error) return error.message
    return "Something went wrong"
}

// ── aging badge ───────────────────────────────────────────────────────────────

function AgingBadge({ days, threshold }: { days: number; threshold: number }) {
    if (days < threshold) return null
    const isUrgent = days >= threshold * 2
    return (
        <span className={cn(
            "inline-flex items-center gap-0.5 text-[9px] font-bold px-1 py-px ml-1 border",
            isUrgent
                ? "bg-red-50 text-red-600 border-red-200"
                : "bg-amber-50 text-amber-600 border-amber-200"
        )}>
            <AlertTriangleIcon size={8} />
            {days}d
        </span>
    )
}

// ── photo placeholder ─────────────────────────────────────────────────────────

function PhotoCell({ photoUrl }: { photoUrl: string | null }) {
    if (photoUrl) {
        return (
            <div className="size-8 shrink-0 overflow-hidden border border-[oklch(0.923_0.003_48.717)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoUrl} alt="Item" className="size-full object-cover" />
            </div>
        )
    }
    return (
        <div className="size-8 shrink-0 flex items-center justify-center border border-dashed border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)]">
            <ImageIcon size={12} className="text-[oklch(0.923_0.003_48.717)]" />
        </div>
    )
}

// ── reconcile buttons ─────────────────────────────────────────────────────────

function ReconcileButtons({
    onSelect,
    disabled,
    size = "md",
}: {
    onSelect: (status: ReconcileStatus) => void
    disabled?: boolean
    size?: "sm" | "md"
}) {
    return (
        <div className="flex items-center gap-1">
            {RECONCILE_ACTIONS.map(action => {
                const Icon = action.icon
                return (
                    <motion.button
                        key={action.status}
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        disabled={disabled}
                        onClick={() => onSelect(action.status)}
                        title={action.label}
                        className={cn(
                            "flex items-center justify-center border transition-colors disabled:opacity-40",
                            size === "sm"
                                ? "size-6 text-[9px]"
                                : "size-7 text-[10px]",
                            action.className
                        )}
                    >
                        <Icon size={size === "sm" ? 10 : 12} />
                    </motion.button>
                )
            })}
        </div>
    )
}

// ── bulk confirm dialog ───────────────────────────────────────────────────────

function BulkConfirmDialog({
    open,
    onClose,
    onConfirm,
    count,
    status,
    isPending,
}: {
    open: boolean
    onClose: () => void
    onConfirm: () => void
    count: number
    status: ReconcileStatus | null
    isPending: boolean
}) {
    const action = RECONCILE_ACTIONS.find(a => a.status === status)
    if (!action) return null

    const Icon = action.icon
    return (
        <Dialog open={open} onOpenChange={o => !o && onClose()}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>Confirm bulk update</DialogTitle>
                    <DialogDescription>
                        This will update {count} item{count !== 1 ? "s" : ""} at once.
                    </DialogDescription>
                </DialogHeader>

                <div className={cn(
                    "flex items-center gap-2 px-3 py-2.5 border",
                    action.className
                )}>
                    <Icon size={14} />
                    <span className={cn("text-xs font-semibold", action.confirmClass)}>
                        Mark as {action.label}
                    </span>
                </div>

                <div className="flex gap-2 pt-1">
                    <Button onClick={onConfirm} disabled={isPending} className="flex-1">
                        {isPending ? "Updating…" : `Confirm ${count} item${count !== 1 ? "s" : ""}`}
                    </Button>
                    <Button variant="outline" onClick={onClose} disabled={isPending} className="flex-1">
                        Cancel
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

// ── bulk action bar ───────────────────────────────────────────────────────────

function BulkActionBar({
    count,
    onAction,
    onDeselect,
    isPending,
}: {
    count: number
    onAction: (status: ReconcileStatus) => void
    onDeselect: () => void
    isPending: boolean
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-3 px-4 py-3 bg-[oklch(0.147_0.004_49.25)] flex-wrap"
        >
            <span className="text-xs font-semibold text-white">
                {count} item{count !== 1 ? "s" : ""} selected
            </span>

            <div className="flex items-center gap-1.5 ml-auto flex-wrap">
                {RECONCILE_ACTIONS.map(action => {
                    const Icon = action.icon
                    return (
                        <motion.button
                            key={action.status}
                            type="button"
                            whileTap={{ scale: 0.94 }}
                            disabled={isPending}
                            onClick={() => onAction(action.status)}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold tracking-widest uppercase border transition-colors disabled:opacity-50",
                                action.className
                            )}
                        >
                            <Icon size={11} />
                            {action.label}
                        </motion.button>
                    )
                })}

                <button
                    type="button"
                    onClick={onDeselect}
                    className="flex items-center gap-1 px-2 py-1.5 text-[10px] font-medium text-white/60 hover:text-white transition-colors"
                >
                    <XIcon size={11} />
                    Deselect
                </button>
            </div>
        </motion.div>
    )
}

// ── desktop table ─────────────────────────────────────────────────────────────

function DesktopTable({
    groups,
    items,
    selectedIds,
    toggleSelect,
    toggleBundleSelect,
    toggleAll,
    onReconcile,
    agingThreshold,
    updatePending,
}: {
    groups: RowGroup[]
    items: ItemRow[]
    selectedIds: Set<string>
    toggleSelect: (id: string) => void
    toggleBundleSelect: (items: ItemRow[]) => void
    toggleAll: () => void
    onReconcile: (id: string, status: ReconcileStatus) => void
    agingThreshold: number
    updatePending: boolean
}) {
    return (
        <div className="hidden md:block overflow-x-auto border border-[oklch(0.923_0.003_48.717)]">
            <table className="w-full" style={{ minWidth: "780px" }}>
                <thead>
                    <tr className="border-b border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)]">
                        <th className="w-10 px-3 py-3">
                            <input
                                type="checkbox"
                                checked={selectedIds.size === items.length && items.length > 0}
                                onChange={toggleAll}
                                className="accent-[oklch(0.518_0.253_323.949)] cursor-pointer"
                            />
                        </th>
                        <th className="w-10 px-2 py-3" />
                        {["Item", "Buyer · Seller", "Platform", "Price", "Status", "Reconcile"].map(h => (
                            <th key={h} className="text-left px-3 py-3 text-[9px] font-semibold tracking-[0.16em] uppercase text-[oklch(0.553_0.013_58.071)]">
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {groups.map(group => {
                        if (group.type === "single") {
                            const { item } = group
                            const saleItem = item.saleItems[0]
                            const price = saleItem ? Number(saleItem.priceAtSale) : null
                            const discount = saleItem ? Number(saleItem.discountAmount) : 0
                            const netPrice = price !== null ? price - discount : null
                            const isPF = saleItem?.paymentType === "PREPAID"
                            const days = getDaysAging(item.createdAt)
                            const isAging = days >= agingThreshold
                            const isUrgent = days >= agingThreshold * 2
                            const isSelected = selectedIds.has(item.id)

                            return (
                                <tr
                                    key={item.id}
                                    className={cn(
                                        "border-b border-[oklch(0.923_0.003_48.717)] last:border-0 transition-colors",
                                        isSelected && "bg-[oklch(0.518_0.253_323.949/0.04)]",
                                        !isSelected && isUrgent && "border-l-2 border-l-red-400 bg-red-50/30",
                                        !isSelected && !isUrgent && isAging && "border-l-2 border-l-amber-400 bg-amber-50/20",
                                        !isSelected && !isAging && "hover:bg-[oklch(0.985_0.001_106.423)]"
                                    )}
                                >
                                    <td className="px-3 py-3">
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => toggleSelect(item.id)}
                                            className="accent-[oklch(0.518_0.253_323.949)] cursor-pointer"
                                        />
                                    </td>
                                    <td className="px-2 py-3">
                                        <PhotoCell photoUrl={item.photoUrl} />
                                    </td>
                                    <td className="px-3 py-3">
                                        <p className="text-xs font-medium text-[oklch(0.147_0.004_49.25)] leading-tight">
                                            {item.name}
                                            <AgingBadge days={days} threshold={agingThreshold} />
                                        </p>
                                        {item.notes && (
                                            <p className="text-[10px] text-[oklch(0.553_0.013_58.071)] italic mt-0.5">
                                                {item.notes}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-3 py-3">
                                        <p className="text-xs text-[oklch(0.147_0.004_49.25)]">
                                            {saleItem?.sale?.buyer?.name ?? "—"}
                                        </p>
                                        <p className="text-[10px] text-[oklch(0.553_0.013_58.071)] mt-0.5">
                                            {item.shiftClaim.seller.name}
                                        </p>
                                    </td>
                                    <td className="px-3 py-3">
                                        <span className={cn(
                                            "text-[9px] font-semibold px-1.5 py-0.5 tracking-wide",
                                            PLATFORM_COLORS[item.platform] ?? PLATFORM_COLORS.OTHER
                                        )}>
                                            {PLATFORM_LABELS[item.platform] ?? item.platform}
                                        </span>
                                    </td>
                                    <td className="px-3 py-3">
                                        {netPrice !== null ? (
                                            <div>
                                                <span className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                                    ₱{netPrice.toLocaleString("en-PH")}
                                                </span>
                                                {isPF && discount > 0 && (
                                                    <span className="text-[9px] text-emerald-600 ml-1">
                                                        PF −{discount.toLocaleString()}
                                                    </span>
                                                )}
                                                {!isPF && (
                                                    <span className="text-[9px] text-[oklch(0.553_0.013_58.071)] block">
                                                        COD
                                                    </span>
                                                )}
                                            </div>
                                        ) : "—"}
                                    </td>
                                    <td className="px-3 py-3">
                                        <ItemStatusBadge status={item.status} size="sm" />
                                    </td>
                                    <td className="px-3 py-3">
                                        <ReconcileButtons
                                            onSelect={status => onReconcile(item.id, status)}
                                            disabled={updatePending}
                                        />
                                    </td>
                                </tr>
                            )
                        }

                        // Bundle group
                        const allSelected = group.items.every(i => selectedIds.has(i.id))
                        const firstItem = group.items[0]
                        const days = firstItem ? getDaysAging(firstItem.createdAt) : 0
                        const isAging = days >= agingThreshold
                        const isUrgent = days >= agingThreshold * 2
                        const isPF = Number(group.pfDiscount) > 0

                        return [
                            // Bundle header row
                            <tr
                                key={`bh-${group.bundleId}`}
                                className={cn(
                                    "border-b border-[oklch(0.923_0.003_48.717)] border-l-2",
                                    isUrgent ? "border-l-red-400 bg-red-50/40" :
                                        isAging ? "border-l-amber-400 bg-amber-50/30" :
                                            "border-l-[oklch(0.518_0.253_323.949)] bg-[oklch(0.518_0.253_323.949/0.04)]"
                                )}
                            >
                                <td className="px-3 py-2.5">
                                    <input
                                        type="checkbox"
                                        checked={allSelected}
                                        onChange={() => toggleBundleSelect(group.items)}
                                        className="accent-[oklch(0.518_0.253_323.949)] cursor-pointer"
                                    />
                                </td>
                                <td className="px-2 py-2.5">
                                    <div className="flex size-8 items-center justify-center bg-[oklch(0.518_0.253_323.949/0.08)]">
                                        <LayersIcon size={12} className="text-[oklch(0.518_0.253_323.949)]" />
                                    </div>
                                </td>
                                <td className="px-3 py-2.5" colSpan={2}>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[9px] font-bold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)]">
                                            Bundle
                                        </span>
                                        <span className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                            {group.label}
                                        </span>
                                        <AgingBadge days={days} threshold={agingThreshold} />
                                    </div>
                                    <p className="text-[10px] text-[oklch(0.553_0.013_58.071)] mt-0.5">
                                        {group.buyerName}
                                    </p>
                                </td>
                                <td className="px-3 py-2.5">
                                    {firstItem && (
                                        <span className={cn(
                                            "text-[9px] font-semibold px-1.5 py-0.5 tracking-wide",
                                            PLATFORM_COLORS[firstItem.platform] ?? PLATFORM_COLORS.OTHER
                                        )}>
                                            {PLATFORM_LABELS[firstItem.platform]}
                                        </span>
                                    )}
                                </td>
                                <td className="px-3 py-2.5">
                                    <span className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                        ₱{Number(group.bundleTotal).toLocaleString("en-PH")}
                                    </span>
                                    {isPF && (
                                        <span className="text-[9px] text-emerald-600 ml-1">
                                            PF −{Number(group.pfDiscount).toLocaleString()}
                                        </span>
                                    )}
                                </td>
                                <td className="px-3 py-2.5" />
                                <td className="px-3 py-2.5">
                                    <ReconcileButtons
                                        onSelect={status => {
                                            group.items.forEach(item => onReconcile(item.id, status))
                                        }}
                                        disabled={updatePending}
                                    />
                                </td>
                            </tr>,

                            // Bundle component rows
                            ...group.items.map((item, i) => (
                                <tr
                                    key={item.id}
                                    className={cn(
                                        "border-b border-[oklch(0.923_0.003_48.717)] last:border-0",
                                        "border-l-2",
                                        isUrgent ? "border-l-red-200 bg-red-50/20" :
                                            isAging ? "border-l-amber-200 bg-amber-50/10" :
                                                "border-l-[oklch(0.518_0.253_323.949/0.2)] bg-[oklch(0.518_0.253_323.949/0.02)]"
                                    )}
                                >
                                    <td className="px-3 py-2">
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.has(item.id)}
                                            onChange={() => toggleSelect(item.id)}
                                            className="accent-[oklch(0.518_0.253_323.949)] cursor-pointer"
                                        />
                                    </td>
                                    <td className="px-2 py-2">
                                        <PhotoCell photoUrl={item.photoUrl} />
                                    </td>
                                    <td className="px-3 py-2" colSpan={3}>
                                        <div className="flex items-center gap-2 pl-3">
                                            <span className="text-[9px] text-[oklch(0.923_0.003_48.717)]">
                                                {i + 1}.
                                            </span>
                                            <span className="text-xs text-[oklch(0.147_0.004_49.25)]">
                                                {item.name}
                                            </span>
                                            <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                                ₱{Number(item.saleItems[0]?.priceAtSale ?? 0).toLocaleString("en-PH")}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-2">
                                        <ItemStatusBadge status={item.status} size="sm" />
                                    </td>
                                    <td className="px-3 py-2">
                                        <ReconcileButtons
                                            onSelect={status => onReconcile(item.id, status)}
                                            disabled={updatePending}
                                            size="sm"
                                        />
                                    </td>
                                </tr>
                            )),
                        ]
                    })}
                </tbody>
            </table>
        </div>
    )
}

// ── mobile card ───────────────────────────────────────────────────────────────

function MobileItemCard({
    item,
    isSelected,
    onSelect,
    onReconcile,
    agingThreshold,
    updatePending,
}: {
    item: ItemRow
    isSelected: boolean
    onSelect: () => void
    onReconcile: (id: string, status: ReconcileStatus) => void
    agingThreshold: number
    updatePending: boolean
}) {
    const saleItem = item.saleItems[0]
    const price = saleItem ? Number(saleItem.priceAtSale) : null
    const discount = saleItem ? Number(saleItem.discountAmount) : 0
    const netPrice = price !== null ? price - discount : null
    const isPF = saleItem?.paymentType === "PREPAID"
    const days = getDaysAging(item.createdAt)
    const isAging = days >= agingThreshold
    const isUrgent = days >= agingThreshold * 2

    return (
        <div className={cn(
            "bg-white border border-[oklch(0.923_0.003_48.717)] overflow-hidden",
            isSelected && "border-[oklch(0.518_0.253_323.949/0.4)] bg-[oklch(0.518_0.253_323.949/0.03)]",
            !isSelected && isUrgent && "border-l-4 border-l-red-400",
            !isSelected && !isUrgent && isAging && "border-l-4 border-l-amber-400",
        )}>
            <div className="flex items-start gap-3 p-3.5">
                {/* Checkbox */}
                <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={onSelect}
                    className="mt-0.5 accent-[oklch(0.518_0.253_323.949)] cursor-pointer shrink-0"
                />

                {/* Photo */}
                <PhotoCell photoUrl={item.photoUrl} />

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[oklch(0.147_0.004_49.25)] leading-tight">
                            {item.name}
                            <AgingBadge days={days} threshold={agingThreshold} />
                        </p>
                        <ItemStatusBadge status={item.status} size="sm" />
                    </div>

                    {item.notes && (
                        <p className="text-[10px] italic text-[oklch(0.553_0.013_58.071)] mt-0.5">
                            {item.notes}
                        </p>
                    )}

                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                            {saleItem?.sale?.buyer?.name ?? "—"}
                        </span>
                        <span className="text-[oklch(0.923_0.003_48.717)] text-[10px]">·</span>
                        <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                            {item.shiftClaim.seller.name}
                        </span>
                        <span className={cn(
                            "text-[9px] font-semibold px-1.5 py-px tracking-wide",
                            PLATFORM_COLORS[item.platform] ?? PLATFORM_COLORS.OTHER
                        )}>
                            {PLATFORM_LABELS[item.platform]}
                        </span>
                    </div>

                    <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-[oklch(0.923_0.003_48.717)]">
                        <div>
                            {netPrice !== null && (
                                <span className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                    ₱{netPrice.toLocaleString("en-PH")}
                                    {isPF && (
                                        <span className="text-[9px] text-emerald-600 ml-1 font-normal">PF</span>
                                    )}
                                </span>
                            )}
                        </div>
                        <ReconcileButtons
                            onSelect={status => onReconcile(item.id, status)}
                            disabled={updatePending}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}

function MobileBundleGroup({
    group,
    selectedIds,
    toggleSelect,
    toggleBundleSelect,
    onReconcile,
    agingThreshold,
    updatePending,
}: {
    group: RowGroup & { type: "bundle" }
    selectedIds: Set<string>
    toggleSelect: (id: string) => void
    toggleBundleSelect: (items: ItemRow[]) => void
    onReconcile: (id: string, status: ReconcileStatus) => void
    agingThreshold: number
    updatePending: boolean
}) {
    const allSelected = group.items.every(i => selectedIds.has(i.id))
    const firstItem = group.items[0]
    const days = firstItem ? getDaysAging(firstItem.createdAt) : 0
    const isAging = days >= agingThreshold
    const isUrgent = days >= agingThreshold * 2
    const isPF = Number(group.pfDiscount) > 0

    return (
        <div className={cn(
            "border border-[oklch(0.923_0.003_48.717)] overflow-hidden",
            isUrgent ? "border-l-4 border-l-red-400" :
                isAging ? "border-l-4 border-l-amber-400" :
                    "border-l-4 border-l-[oklch(0.518_0.253_323.949)]"
        )}>
            {/* Bundle header */}
            <div className="flex items-center gap-3 px-3.5 py-3 bg-[oklch(0.518_0.253_323.949/0.04)] border-b border-[oklch(0.923_0.003_48.717)]">
                <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={() => toggleBundleSelect(group.items)}
                    className="accent-[oklch(0.518_0.253_323.949)] cursor-pointer shrink-0"
                />
                <LayersIcon size={13} className="text-[oklch(0.518_0.253_323.949)] shrink-0" />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-bold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)]">Bundle</span>
                        <span className="text-xs font-medium text-[oklch(0.147_0.004_49.25)] truncate">{group.label}</span>
                        <AgingBadge days={days} threshold={agingThreshold} />
                    </div>
                    <p className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                        {group.buyerName} · ₱{Number(group.bundleTotal).toLocaleString("en-PH")}
                        {isPF && <span className="text-emerald-600 ml-1">PF</span>}
                    </p>
                </div>
                <ReconcileButtons
                    onSelect={status => group.items.forEach(i => onReconcile(i.id, status))}
                    disabled={updatePending}
                    size="sm"
                />
            </div>

            {/* Component items */}
            {group.items.map((item, i) => (
                <div
                    key={item.id}
                    className="flex items-center gap-3 px-3.5 py-2.5 border-b border-[oklch(0.923_0.003_48.717)] last:border-0 bg-white"
                >
                    <input
                        type="checkbox"
                        checked={selectedIds.has(item.id)}
                        onChange={() => toggleSelect(item.id)}
                        className="accent-[oklch(0.518_0.253_323.949)] cursor-pointer shrink-0"
                    />
                    <span className="text-[9px] text-[oklch(0.923_0.003_48.717)] shrink-0">{i + 1}.</span>
                    <PhotoCell photoUrl={item.photoUrl} />
                    <div className="flex-1 min-w-0">
                        <span className="text-xs text-[oklch(0.147_0.004_49.25)]">{item.name}</span>
                        <span className="text-[10px] text-[oklch(0.553_0.013_58.071)] ml-2">
                            ₱{Number(item.saleItems[0]?.priceAtSale ?? 0).toLocaleString("en-PH")}
                        </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <ItemStatusBadge status={item.status} size="sm" />
                        <ReconcileButtons
                            onSelect={status => onReconcile(item.id, status)}
                            disabled={updatePending}
                            size="sm"
                        />
                    </div>
                </div>
            ))}
        </div>
    )
}

// ── main component ────────────────────────────────────────────────────────────

export function ReconciliationTable({ items }: Props) {
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
    const [pendingBulk, setPendingBulk] = useState<ReconcileStatus | null>(null)
    const [showConfirm, setShowConfirm] = useState(false)

    const updateMutation = useUpdateItemStatus()
    const bulkMutation = useBulkUpdateItemStatus()
    const { data: settings } = useSettings()
    const agingThreshold = settings?.aging_alert_days ?? 3

    function toggleSelect(id: string) {
        setSelectedIds(prev => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })
    }

    function toggleBundleSelect(bundleItems: ItemRow[]) {
        const ids = bundleItems.map(i => i.id)
        const allSelected = ids.every(id => selectedIds.has(id))
        setSelectedIds(prev => {
            const next = new Set(prev)
            allSelected ? ids.forEach(id => next.delete(id)) : ids.forEach(id => next.add(id))
            return next
        })
    }

    function toggleAll() {
        selectedIds.size === items.length
            ? setSelectedIds(new Set())
            : setSelectedIds(new Set(items.map(i => i.id)))
    }

    function handleSingleReconcile(id: string, status: ReconcileStatus) {
        updateMutation.mutate({ id, input: { status } })
    }

    function handleBulkAction(status: ReconcileStatus) {
        setPendingBulk(status)
        setShowConfirm(true)
    }

    function handleBulkConfirm() {
        if (!pendingBulk || selectedIds.size === 0) return
        bulkMutation.mutate(
            { itemIds: Array.from(selectedIds), status: pendingBulk },
            {
                onSuccess: () => {
                    setSelectedIds(new Set())
                    setShowConfirm(false)
                    setPendingBulk(null)
                },
            }
        )
    }

    if (items.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center gap-3"
            >
                <div className="flex size-12 items-center justify-center bg-[oklch(0.985_0.001_106.423)]">
                    <CheckIcon size={22} className="text-[oklch(0.923_0.003_48.717)]" />
                </div>
                <div>
                    <p className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">No items found</p>
                    <p className="text-[11px] font-light text-[oklch(0.553_0.013_58.071)] mt-0.5">
                        Try adjusting your filters.
                    </p>
                </div>
            </motion.div>
        )
    }

    const groups = buildRowGroups(items)
    const errorMsg = getErrorMessage(bulkMutation.error) || getErrorMessage(updateMutation.error)

    return (
        <div className="flex flex-col gap-3">
            {/* Error */}
            {errorMsg && (
                <div className="px-4 py-2.5 border border-destructive/20 bg-destructive/5 text-xs text-destructive">
                    {errorMsg}
                </div>
            )}

            {/* Bulk action bar */}
            <AnimatePresence>
                {selectedIds.size > 0 && (
                    <BulkActionBar
                        count={selectedIds.size}
                        onAction={handleBulkAction}
                        onDeselect={() => setSelectedIds(new Set())}
                        isPending={bulkMutation.isPending}
                    />
                )}
            </AnimatePresence>

            {/* Desktop table */}
            <DesktopTable
                groups={groups}
                items={items}
                selectedIds={selectedIds}
                toggleSelect={toggleSelect}
                toggleBundleSelect={toggleBundleSelect}
                toggleAll={toggleAll}
                onReconcile={handleSingleReconcile}
                agingThreshold={agingThreshold}
                updatePending={updateMutation.isPending}
            />

            {/* Mobile cards */}
            <div className="flex flex-col gap-3 md:hidden">
                {groups.map(group => {
                    if (group.type === "single") {
                        return (
                            <motion.div
                                key={group.item.id}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <MobileItemCard
                                    item={group.item}
                                    isSelected={selectedIds.has(group.item.id)}
                                    onSelect={() => toggleSelect(group.item.id)}
                                    onReconcile={handleSingleReconcile}
                                    agingThreshold={agingThreshold}
                                    updatePending={updateMutation.isPending}
                                />
                            </motion.div>
                        )
                    }
                    return (
                        <motion.div
                            key={group.bundleId}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <MobileBundleGroup
                                group={group}
                                selectedIds={selectedIds}
                                toggleSelect={toggleSelect}
                                toggleBundleSelect={toggleBundleSelect}
                                onReconcile={handleSingleReconcile}
                                agingThreshold={agingThreshold}
                                updatePending={updateMutation.isPending}
                            />
                        </motion.div>
                    )
                })}
            </div>

            {/* Aging legend */}
            {items.some(i => getDaysAging(i.createdAt) >= agingThreshold) && (
                <div className="flex items-center gap-4 text-[10px] text-[oklch(0.553_0.013_58.071)] pt-1">
                    <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 border-l-4 border-l-amber-400 inline-block" />
                        Aging ({agingThreshold}+ days)
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 border-l-4 border-l-red-400 inline-block" />
                        Urgent ({agingThreshold * 2}+ days)
                    </span>
                </div>
            )}

            {/* Bulk confirm dialog */}
            <BulkConfirmDialog
                open={showConfirm}
                onClose={() => setShowConfirm(false)}
                onConfirm={handleBulkConfirm}
                count={selectedIds.size}
                status={pendingBulk}
                isPending={bulkMutation.isPending}
            />
        </div>
    )
}