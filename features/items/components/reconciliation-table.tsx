// features/items/components/reconciliation-table.tsx

"use client"

import { useState } from "react"
import { useUpdateItemStatus, useBulkUpdateItemStatus } from "@/features/items"
import { useSettings } from "@/features/settings"
import type { ItemRow } from "@/features/items"
import { ItemStatusBadge } from "./item-status-badge"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { AlertTriangleIcon } from "lucide-react"
import axios from "axios"
import { cn } from "@/lib/utils"

const PLATFORM_LABELS: Record<string, string> = {
    SHOPEE: "Shopee",
    TIKTOK: "TikTok",
    FACEBOOK: "Facebook",
    OTHER: "Other",
}

const RECONCILE_STATUSES = [
    { value: "SOLD_CONFIRMED", label: "Sold Confirmed" },
    { value: "JOYJOY", label: "JoyJoy" },
    { value: "RETURNED_TO_SELLER", label: "Returned to Seller" },
]

type Props = {
    items: ItemRow[]
}

// Group items: bundle items grouped under their appliedBundleId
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

function buildRowGroups(items: ItemRow[]): RowGroup[] {
    const groups: RowGroup[] = []
    const bundleMap = new Map<string, RowGroup & { type: "bundle" }>()

    for (const item of items) {
        const saleItem = item.saleItems[0]
        const appliedBundleItem = saleItem?.appliedBundleItem

        if (appliedBundleItem) {
            const bundleId = appliedBundleItem.appliedBundleId
            if (!bundleMap.has(bundleId)) {
                const prices = appliedBundleItem.appliedBundle.bundlePrice.componentPrices
                const label = prices
                    .map((p) => `₱${Number(p).toLocaleString("en-PH")}`)
                    .join(" & ")
                const buyerName = saleItem?.sale?.buyer?.name ?? "—"
                const group: RowGroup & { type: "bundle" } = {
                    type: "bundle",
                    bundleId,
                    bundleTotal: appliedBundleItem.appliedBundle.bundleTotal,
                    pfDiscount: appliedBundleItem.appliedBundle.pfDiscount,
                    label,
                    buyerName,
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
    return Math.floor(
        (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)
    )
}

function AgingBadge({ days, threshold }: { days: number; threshold: number }) {
    if (days < threshold) return null
    const isUrgent = days >= threshold * 2
    return (
        <span
            className={cn(
                "inline-flex items-center gap-0.5 text-xs px-1.5 py-0.5 font-medium ml-1",
                isUrgent
                    ? "bg-destructive/15 text-destructive border border-destructive/30"
                    : "bg-amber-100 text-amber-700 border border-amber-300"
            )}
        >
            <AlertTriangleIcon className="w-2.5 h-2.5" />
            {days}d
        </span>
    )
}

export function ReconciliationTable({ items }: Props) {
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
    const [bulkStatus, setBulkStatus] = useState("")
    const updateMutation = useUpdateItemStatus()
    const bulkMutation = useBulkUpdateItemStatus()
    const { data: settings } = useSettings()
    const agingThreshold = settings?.aging_alert_days ?? 3

    function toggleSelect(id: string) {
        setSelectedIds((prev) => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })
    }

    function toggleBundleSelect(bundleItems: ItemRow[]) {
        const ids = bundleItems.map((i) => i.id)
        const allSelected = ids.every((id) => selectedIds.has(id))
        setSelectedIds((prev) => {
            const next = new Set(prev)
            if (allSelected) {
                ids.forEach((id) => next.delete(id))
            } else {
                ids.forEach((id) => next.add(id))
            }
            return next
        })
    }

    function toggleAll() {
        if (selectedIds.size === items.length) {
            setSelectedIds(new Set())
        } else {
            setSelectedIds(new Set(items.map((i) => i.id)))
        }
    }

    function handleBulkUpdate() {
        if (!bulkStatus || selectedIds.size === 0) return
        bulkMutation.mutate(
            {
                itemIds: Array.from(selectedIds),
                status: bulkStatus as "SOLD_CONFIRMED" | "JOYJOY" | "RETURNED_TO_SELLER",
            },
            { onSuccess: () => setSelectedIds(new Set()) }
        )
    }

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error))
            return error.response?.data?.error ?? "Something went wrong"
        if (error instanceof Error) return error.message
        return "Something went wrong"
    }

    if (items.length === 0) {
        return (
            <p className="text-sm text-muted-foreground py-8 text-center">
                No items to reconcile.
            </p>
        )
    }

    const groups = buildRowGroups(items)

    const ReconcileSelect = ({
        onSelect,
        placeholder = "Reconcile…",
    }: {
        onSelect: (status: string) => void
        placeholder?: string
    }) => (
        <Select
            value=""
            onValueChange={(e) => onSelect(e!)}
            disabled={updateMutation.isPending}
        >
            <SelectTrigger className="w-36 h-7 text-xs">
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {RECONCILE_STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                        {s.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )

    return (
        <div className="space-y-3">

            {/* Bulk actions */}
            {selectedIds.size > 0 && (
                <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 border border-border">
                    <span className="text-sm text-muted-foreground">
                        {selectedIds.size} selected
                    </span>
                    <Select value={bulkStatus} onValueChange={(e) => setBulkStatus(e!)}>
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Set status…" />
                        </SelectTrigger>
                        <SelectContent>
                            {RECONCILE_STATUSES.map((s) => (
                                <SelectItem key={s.value} value={s.value}>
                                    {s.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button
                        size="sm"
                        disabled={!bulkStatus || bulkMutation.isPending}
                        onClick={handleBulkUpdate}
                    >
                        {bulkMutation.isPending ? "Updating…" : "Apply"}
                    </Button>
                </div>
            )}

            {getErrorMessage(bulkMutation.error) && (
                <p className="text-sm text-destructive">
                    {getErrorMessage(bulkMutation.error)}
                </p>
            )}

            <div className="border border-border overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-border bg-muted/50">
                            <th className="px-3 py-2">
                                <input
                                    type="checkbox"
                                    checked={
                                        selectedIds.size === items.length && items.length > 0
                                    }
                                    onChange={toggleAll}
                                    className="accent-primary"
                                />
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-muted-foreground">
                                Item
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-muted-foreground">
                                Buyer
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-muted-foreground">
                                Seller
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-muted-foreground">
                                Platform
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-muted-foreground">
                                Price
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-muted-foreground">
                                Payment
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-muted-foreground">
                                Status
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-muted-foreground">
                                Age
                            </th>
                            <th className="px-3 py-2" />
                        </tr>
                    </thead>
                    <tbody>
                        {groups.map((group) => {
                            if (group.type === "single") {
                                const item = group.item
                                const saleItem = item.saleItems[0]
                                const price = saleItem ? Number(saleItem.priceAtSale) : null
                                const discount = saleItem ? Number(saleItem.discountAmount) : 0
                                const isPF = saleItem?.paymentType === "PREPAID"
                                const netPrice = price !== null ? price - discount : null
                                const daysAging = getDaysAging(item.createdAt)
                                const isAging = daysAging >= agingThreshold
                                const isUrgent = daysAging >= agingThreshold * 2

                                return (
                                    <tr
                                        key={item.id}
                                        className={cn(
                                            "border-b border-border last:border-0 transition-colors",
                                            isUrgent
                                                ? "bg-destructive/5 hover:bg-destructive/10"
                                                : isAging
                                                    ? "bg-amber-50/60 hover:bg-amber-50"
                                                    : "hover:bg-muted/20"
                                        )}
                                    >
                                        <td className="px-3 py-2">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.has(item.id)}
                                                onChange={() => toggleSelect(item.id)}
                                                className="accent-primary"
                                            />
                                        </td>
                                        <td className="px-3 py-2 font-medium text-foreground">
                                            {item.name}
                                            {item.notes && (
                                                <p className="text-xs text-muted-foreground font-normal mt-0.5 italic">
                                                    {item.notes}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-3 py-2 text-muted-foreground">
                                            {saleItem?.sale?.buyer?.name ?? "—"}
                                        </td>
                                        <td className="px-3 py-2 text-muted-foreground">
                                            {item.shiftClaim.seller.name}
                                        </td>
                                        <td className="px-3 py-2 text-muted-foreground">
                                            {PLATFORM_LABELS[item.platform]}
                                        </td>
                                        <td className="px-3 py-2 font-medium text-foreground">
                                            {netPrice !== null ? (
                                                <span>
                                                    ₱{netPrice.toLocaleString("en-PH")}
                                                    {discount > 0 && (
                                                        <span className="text-xs text-muted-foreground ml-1 line-through">
                                                            ₱{price!.toLocaleString("en-PH")}
                                                        </span>
                                                    )}
                                                </span>
                                            ) : (
                                                "—"
                                            )}
                                        </td>
                                        <td className="px-3 py-2">
                                            {isPF ? (
                                                <span className="text-xs font-medium text-primary">
                                                    PF{discount > 0 && ` (-₱${discount.toLocaleString("en-PH")})`}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">COD</span>
                                            )}
                                        </td>
                                        <td className="px-3 py-2">
                                            <ItemStatusBadge status={item.status} />
                                        </td>
                                        <td className="px-3 py-2 text-xs text-muted-foreground whitespace-nowrap">
                                            {new Date(item.createdAt).toLocaleDateString("en-PH")}
                                            <AgingBadge days={daysAging} threshold={agingThreshold} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <ReconcileSelect
                                                onSelect={(status) =>
                                                    updateMutation.mutate({
                                                        id: item.id,
                                                        input: {
                                                            status: status as
                                                                | "SOLD_CONFIRMED"
                                                                | "JOYJOY"
                                                                | "RETURNED_TO_SELLER"
                                                                | "COMPLETED",
                                                        },
                                                    })
                                                }
                                            />
                                        </td>
                                    </tr>
                                )
                            }

                            // Bundle group
                            const allSelected = group.items.every((i) => selectedIds.has(i.id))
                            const isPF = Number(group.pfDiscount) > 0
                            const firstItem = group.items[0]
                            const daysAging = firstItem ? getDaysAging(firstItem.createdAt) : 0
                            const isAging = daysAging >= agingThreshold
                            const isUrgent = daysAging >= agingThreshold * 2

                            return [
                                // Bundle header row
                                <tr
                                    key={`bundle-header-${group.bundleId}`}
                                    className={cn(
                                        "border-b border-border",
                                        isUrgent
                                            ? "bg-destructive/5"
                                            : isAging
                                                ? "bg-amber-50/60"
                                                : "bg-primary/5"
                                    )}
                                >
                                    <td className="px-3 py-2">
                                        <input
                                            type="checkbox"
                                            checked={allSelected}
                                            onChange={() => toggleBundleSelect(group.items)}
                                            className="accent-primary"
                                        />
                                    </td>
                                    <td className="px-3 py-2" colSpan={2}>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold text-primary uppercase tracking-widest">
                                                Bundle
                                            </span>
                                            <span className="text-xs font-medium text-foreground">
                                                {group.label}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 text-muted-foreground text-xs">
                                        {group.buyerName}
                                    </td>
                                    <td className="px-3 py-2 text-muted-foreground text-xs">
                                        {firstItem ? PLATFORM_LABELS[firstItem.platform] : "—"}
                                    </td>
                                    <td className="px-3 py-2 font-semibold text-foreground">
                                        ₱{Number(group.bundleTotal).toLocaleString("en-PH")}
                                        {isPF && (
                                            <span className="text-xs text-muted-foreground font-normal ml-1">
                                                (PF -₱{Number(group.pfDiscount).toLocaleString("en-PH")})
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-3 py-2">
                                        {isPF ? (
                                            <span className="text-xs font-medium text-primary">PF</span>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">COD</span>
                                        )}
                                    </td>
                                    <td className="px-3 py-2" />
                                    <td className="px-3 py-2 text-xs text-muted-foreground whitespace-nowrap">
                                        {firstItem &&
                                            new Date(firstItem.createdAt).toLocaleDateString("en-PH")}
                                        <AgingBadge days={daysAging} threshold={agingThreshold} />
                                    </td>
                                    <td className="px-3 py-2">
                                        <ReconcileSelect
                                            placeholder="Reconcile all…"
                                            onSelect={(status) => {
                                                group.items.forEach((item) =>
                                                    updateMutation.mutate({
                                                        id: item.id,
                                                        input: {
                                                            status: status as
                                                                | "SOLD_CONFIRMED"
                                                                | "JOYJOY"
                                                                | "RETURNED_TO_SELLER"
                                                                | "COMPLETED",
                                                        },
                                                    })
                                                )
                                            }}
                                        />
                                    </td>
                                </tr>,

                                // Bundle component rows
                                ...group.items.map((item, i) => (
                                    <tr
                                        key={item.id}
                                        className={cn(
                                            "border-b border-border last:border-0 transition-colors",
                                            isUrgent
                                                ? "bg-destructive/5 hover:bg-destructive/10"
                                                : isAging
                                                    ? "bg-amber-50/40 hover:bg-amber-50"
                                                    : "bg-muted/5 hover:bg-muted/10"
                                        )}
                                    >
                                        <td className="px-3 py-1.5">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.has(item.id)}
                                                onChange={() => toggleSelect(item.id)}
                                                className="accent-primary"
                                            />
                                        </td>
                                        <td className="px-3 py-1.5 text-foreground" colSpan={2}>
                                            <div className="flex items-center gap-2 pl-4">
                                                <span className="text-muted-foreground text-xs">
                                                    {i + 1}.
                                                </span>
                                                <span className="text-sm">{item.name}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    ₱{Number(item.saleItems[0]?.priceAtSale ?? 0).toLocaleString("en-PH")}
                                                </span>
                                            </div>
                                        </td>
                                        <td
                                            className="px-3 py-1.5 text-muted-foreground text-xs"
                                            colSpan={4}
                                        >
                                            {new Date(item.createdAt).toLocaleDateString("en-PH")}
                                        </td>
                                        <td className="px-3 py-1.5">
                                            <ItemStatusBadge status={item.status} />
                                        </td>
                                        <td className="px-3 py-1.5" />
                                        <td className="px-3 py-1.5">
                                            <ReconcileSelect
                                                onSelect={(status) =>
                                                    updateMutation.mutate({
                                                        id: item.id,
                                                        input: {
                                                            status: status as
                                                                | "SOLD_CONFIRMED"
                                                                | "JOYJOY"
                                                                | "RETURNED_TO_SELLER"
                                                                | "COMPLETED",
                                                        },
                                                    })
                                                }
                                            />
                                        </td>
                                    </tr>
                                )),
                            ]
                        })}
                    </tbody>
                </table>
            </div>

            {/* Legend */}
            {items.some((i) => getDaysAging(i.createdAt) >= agingThreshold) && (
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-amber-100 border border-amber-300 inline-block" />
                        Aging ({agingThreshold}+ days)
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-destructive/15 border border-destructive/30 inline-block" />
                        Urgent ({agingThreshold * 2}+ days)
                    </span>
                </div>
            )}
        </div>
    )
}