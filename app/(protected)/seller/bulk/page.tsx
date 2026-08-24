// app/(protected)/seller/bulk/page.tsx

"use client"

import { useState, useCallback } from "react"
import { useAuthStore } from "@/features/auth"
import { useShifts } from "@/features/shifts"
import { useCategories } from "@/features/categories"
import { useBundlePrices } from "@/features/bundle-prices"
import { useSettings } from "@/features/settings"
import { useQueryClient } from "@tanstack/react-query"
import { BulkBuyerCard } from "@/features/items/components/bulk-buyer-card"
import { BulkSummary } from "@/features/items/components/bulk-summary"
import { BulkCSVImport } from "@/features/items/components/bulk-csv-import"
import { BuyerSearchInput } from "@/features/buyers/components/buyer-search-input"
import type { BuyerWithTags } from "@/features/buyers"
import type { BulkItemRow } from "@/features/items/schemas/bulk-entry.schema"
import type { CSVPreviewRow } from "@/app/api/items/bulk-csv/route"
import { formatBusinessDate, getWeekStart } from "@/lib/utils/timezone"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { PlusIcon, CheckCircleIcon } from "lucide-react"
import api from "@/lib/axios"
import axios from "axios"

type BuyerEntry = {
    buyer: BuyerWithTags
    items: BulkItemRow[]
}

type SubmitResult = {
    results: { buyerName: string; success: number; failed: number; errors: string[] }[]
    totalSuccess: number
    totalFailed: number
}

const SHIFT_TYPE_LABELS: Record<string, string> = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
}

export default function BulkEntryPage() {
    const user = useAuthStore((s) => s.user)
    const queryClient = useQueryClient()
    const { data: settings } = useSettings()

    const today = new Date()
    const weekStart = formatBusinessDate(getWeekStart(today))
    const { data: shifts } = useShifts({ weekStart, sellerId: user?.id })
    const { data: categories } = useCategories()
    const { data: bundles } = useBundlePrices()

    const [mode, setMode] = useState<"manual" | "csv">("manual")
    const [shiftClaimId, setShiftClaimId] = useState("")
    const [buyerEntries, setBuyerEntries] = useState<BuyerEntry[]>([])
    const [defaultPlatform, setDefaultPlatform] = useState("SHOPEE")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null)
    const [submitError, setSubmitError] = useState<string | null>(null)

    const defaultPfDiscount = settings?.pf_discount_default ?? 50

    // Get seller's own claims
    const myClaims = shifts?.flatMap((s) =>
        s.claims
            .filter((c) => c.sellerId === user?.id)
            .map((c) => ({
                claimId: c.id,
                date: new Date(s.date).toLocaleDateString("en-PH", {
                    weekday: "short", month: "short", day: "numeric",
                }),
                shiftType: s.shiftType,
                status: s.status,
            }))
    ) ?? []

    function handleAddBuyer(buyer: BuyerWithTags) {
        if (buyerEntries.find((e) => e.buyer.id === buyer.id)) return
        setBuyerEntries((prev) => [...prev, { buyer, items: [] }])
    }

    function handleRemoveBuyer(buyerId: string) {
        setBuyerEntries((prev) => prev.filter((e) => e.buyer.id !== buyerId))
    }

    function handleItemsChange(buyerId: string, items: BulkItemRow[]) {
        setBuyerEntries((prev) =>
            prev.map((e) => e.buyer.id === buyerId ? { ...e, items } : e)
        )
    }

    // Build summary entries
    const summaryEntries = buyerEntries
        .filter((e) => e.items.length > 0)
        .map((e) => ({
            buyerId: e.buyer.id,
            buyerName: e.buyer.name,
            items: e.items,
        }))

    async function handleSubmit() {
        if (!shiftClaimId || summaryEntries.length === 0) return
        setIsSubmitting(true)
        setSubmitError(null)
        setSubmitResult(null)

        try {
            console.log({ summaryEntries })
            const { data } = await api.post<{ data: SubmitResult }>("/items/bulk", {
                shiftClaimId,
                entries: summaryEntries,
            })
            setSubmitResult(data.data)
            setBuyerEntries([])
            queryClient.invalidateQueries({ queryKey: ["items"] })
            queryClient.invalidateQueries({ queryKey: ["sales"] })
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setSubmitError(err.response?.data?.error ?? "Something went wrong")
            } else {
                setSubmitError("Something went wrong")
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    function handleCSVImport(rows: CSVPreviewRow[]) {
        // Group by buyer — create entries
        const grouped = new Map<string, { buyerName: string; buyerId: string | null; items: BulkItemRow[] }>()

        for (const row of rows) {
            if (row.error || !row.categoryId) continue
            const key = row.buyerName.toLowerCase()
            if (!grouped.has(key)) {
                grouped.set(key, { buyerName: row.buyerName, buyerId: row.buyerId, items: [] })
            }
            grouped.get(key)!.items.push({
                categoryId: row.categoryId,
                price: row.price,
                platform: row.platform as "SHOPEE" | "TIKTOK" | "FACEBOOK" | "OTHER",
                paymentType: row.paymentType as "COD" | "PREPAID",
                discountAmount: row.discountAmount,
                notes: row.notes || undefined,
            })
        }

        // Convert to buyer entries (only buyers that already exist)
        const newEntries: BuyerEntry[] = []
        for (const [, group] of grouped) {
            if (group.buyerId) {
                newEntries.push({
                    buyer: {
                        id: group.buyerId,
                        name: group.buyerName,
                        isBlocked: false,
                        tagAssignments: [],
                        createdAt: "",
                        updatedAt: "",
                    },
                    items: group.items,
                })
            }
        }
        setBuyerEntries(newEntries)
        setMode("manual")
    }

    function handleReset() {
        setSubmitResult(null)
        setShiftClaimId("")
        setBuyerEntries([])
    }

    return (
        <div className="px-6 py-10 max-w-6xl mx-auto">

            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-foreground font-heading">Bulk Add Sales</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Add multiple items across multiple buyers after a live session.
                </p>
            </div>

            {/* Success state */}
            {submitResult && (
                <div className="border border-green-200 bg-green-50 px-6 py-8 text-center space-y-3 mb-6">
                    <CheckCircleIcon className="w-10 h-10 text-green-600 mx-auto" />
                    <p className="text-lg font-semibold text-green-800">
                        {submitResult.totalSuccess} item{submitResult.totalSuccess !== 1 ? "s" : ""} added successfully
                    </p>
                    {submitResult.totalFailed > 0 && (
                        <p className="text-sm text-destructive">
                            {submitResult.totalFailed} item{submitResult.totalFailed !== 1 ? "s" : ""} failed
                        </p>
                    )}
                    <div className="space-y-1 text-sm text-green-700">
                        {submitResult.results.map((r) => (
                            <p key={r.buyerName}>
                                {r.buyerName}: {r.success} added
                                {r.failed > 0 && `, ${r.failed} failed`}
                            </p>
                        ))}
                    </div>
                    <Button variant="outline" onClick={handleReset} className="mt-2">
                        Add more sales
                    </Button>
                </div>
            )}

            {!submitResult && (
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">

                    {/* Left — main entry area */}
                    <div className="space-y-4">

                        {/* Step 1 — Shift claim */}
                        <div className="border border-border p-4">
                            <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading mb-3">
                                1. Select shift
                            </p>
                            {myClaims.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    No active shifts this week.{" "}
                                    <a href="/seller/shifts" className="text-primary hover:underline">
                                        View shifts →
                                    </a>
                                </p>
                            ) : (
                                <Select value={shiftClaimId} onValueChange={(e) => setShiftClaimId(e!)}>
                                    <SelectTrigger className="max-w-xs">
                                        <SelectValue placeholder="Pick a shift…" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {myClaims.map((claim) => (
                                            <SelectItem key={claim.claimId} value={claim.claimId}>
                                                {claim.date} — {SHIFT_TYPE_LABELS[claim.shiftType]}
                                                {claim.status === "ACTIVE" && " (active)"}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </div>

                        {shiftClaimId && (
                            <>
                                {/* Step 2 — Mode + buyer search */}
                                <div className="border border-border p-4 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                                            2. Add buyers & items
                                        </p>
                                        <div className="flex gap-1">
                                            <button
                                                type="button"
                                                onClick={() => setMode("manual")}
                                                className={`text-xs px-3 py-1 border transition-colors ${mode === "manual"
                                                    ? "border-primary bg-primary/10 text-primary"
                                                    : "border-border text-muted-foreground"
                                                    }`}
                                            >
                                                Manual
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setMode("csv")}
                                                className={`text-xs px-3 py-1 border transition-colors ${mode === "csv"
                                                    ? "border-primary bg-primary/10 text-primary"
                                                    : "border-border text-muted-foreground"
                                                    }`}
                                            >
                                                Import CSV
                                            </button>
                                        </div>
                                    </div>

                                    {mode === "manual" ? (
                                        <div className="flex gap-2 items-start">
                                            <div className="flex-1 max-w-xs">
                                                <BuyerSearchInput
                                                    onSelect={handleAddBuyer}
                                                    placeholder="Search and add buyer…"
                                                />
                                            </div>
                                            {buyerEntries.length > 0 && (
                                                <p className="text-xs text-muted-foreground pt-2">
                                                    {buyerEntries.length} buyer{buyerEntries.length !== 1 ? "s" : ""} added
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <BulkCSVImport
                                            shiftClaimId={shiftClaimId}
                                            onImportReady={handleCSVImport}
                                        />
                                    )}
                                </div>

                                {/* Buyer cards */}
                                {buyerEntries.length > 0 && (
                                    <div className="space-y-3">
                                        {buyerEntries.map((entry) => (
                                            <BulkBuyerCard
                                                key={entry.buyer.id}
                                                buyerId={entry.buyer.id}
                                                buyerName={entry.buyer.name}
                                                isBlocked={entry.buyer.isBlocked}
                                                categories={categories ?? []}
                                                bundles={bundles ?? []}
                                                defaultPlatform={defaultPlatform}
                                                defaultPfDiscount={defaultPfDiscount}
                                                onRemoveBuyer={() => handleRemoveBuyer(entry.buyer.id)}
                                                onItemsChange={(items) => handleItemsChange(entry.buyer.id, items)}
                                                onPlatformChange={setDefaultPlatform}
                                            />
                                        ))}
                                    </div>
                                )}

                                {submitError && (
                                    <div className="px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                                        {submitError}
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Right — sticky summary */}
                    <div className="lg:sticky lg:top-6 self-start">
                        <BulkSummary
                            entries={summaryEntries}
                            onSubmit={handleSubmit}
                            isSubmitting={isSubmitting}
                        />
                    </div>

                </div>
            )}
        </div>
    )
}