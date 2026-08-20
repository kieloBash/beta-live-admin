// app/(protected)/seller/live/page.tsx

"use client"

import { useState } from "react"
import { useAuthStore } from "@/features/auth"
import { useShifts } from "@/features/shifts"
import { useSales } from "@/features/sales"
import { ItemEntryForm } from "@/features/items/components/item-entry-form"
import { BundleEntryForm } from "@/features/items/components/bundle-entry-form"
import { SaleCard } from "@/features/sales/components/sale-card"
import { formatBusinessDate, getWeekStart, getWeekDays } from "@/lib/utils/timezone"
import type { ShiftClaimRow, ShiftRow } from "@/features/shifts"
import { Button } from "@/components/ui/button"
import { PackageIcon, TagIcon } from "lucide-react"

const SHIFT_TYPE_LABELS: Record<string, string> = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
}

type EntryMode = "item" | "bundle"

// Extended claim type that carries the full parent shift for display purposes
type ClaimWithShift = ShiftClaimRow & { shift: ShiftRow }

export default function SellerLivePage() {
    const user = useAuthStore((s) => s.user)
    const [selectedClaim, setSelectedClaim] = useState<ClaimWithShift | null>(null)
    const [entryMode, setEntryMode] = useState<EntryMode>("item")

    const weekDays = getWeekDays(new Date())
    const weekStart = formatBusinessDate(getWeekStart(new Date()))

    const { data: shifts, isLoading: loadingShifts } = useShifts({ weekStart })

    // Collect all active claims for this seller across the current week
    const myClaims: ClaimWithShift[] = shifts?.flatMap((shift) =>
        shift.claims
            .filter((c) => c.sellerId === user?.id && c.status === "ACTIVE")
            .map((c) => ({ ...c, shift }))
    ) ?? []

    const { data: sales, isLoading: loadingSales } = useSales({
        shiftClaimId: selectedClaim?.id,
    })

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-6xl mx-auto px-4 py-6">

                <div className="mb-6">
                    <h1 className="text-2xl font-semibold text-foreground font-heading">Live</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Select your shift to start adding invoices.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Left: Shift selector + entry form */}
                    <div className="lg:col-span-1 space-y-4">

                        <div>
                            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2 font-heading">
                                Your shifts this week
                            </p>

                            {loadingShifts && (
                                <p className="text-sm text-muted-foreground">Loading…</p>
                            )}

                            {myClaims.length === 0 && !loadingShifts && (
                                <div className="border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                                    No active shifts claimed this week.
                                    <br />
                                    Go to{" "}
                                    <a href="/seller/shifts" className="text-primary underline">
                                        Shifts
                                    </a>{" "}
                                    to claim one.
                                </div>
                            )}

                            <div className="space-y-1.5">
                                {myClaims.map((claim) => (
                                    <button
                                        key={claim.id}
                                        type="button"
                                        onClick={() => setSelectedClaim(claim)}
                                        className={`w-full text-left px-3 py-2.5 border text-sm transition-colors ${selectedClaim?.id === claim.id
                                            ? "border-primary bg-primary/5 text-foreground"
                                            : "border-border hover:bg-muted/30 text-foreground"
                                            }`}
                                    >
                                        <p className="font-medium">
                                            {SHIFT_TYPE_LABELS[claim.shift.shiftType] ?? claim.shift.shiftType}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {new Date(claim.shift.date).toLocaleDateString("en-PH", {
                                                weekday: "long",
                                                month: "short",
                                                day: "numeric",
                                            })}
                                            {claim.isBackup && (
                                                <span className="ml-1 text-amber-600">(backup)</span>
                                            )}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Entry form */}
                        {selectedClaim && (
                            <div>
                                <div className="flex gap-1 mb-3">
                                    <Button
                                        type="button"
                                        variant={entryMode === "item" ? "default" : "outline"}
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => setEntryMode("item")}
                                    >
                                        <PackageIcon className="w-3.5 h-3.5 mr-1" />
                                        Single item
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={entryMode === "bundle" ? "default" : "outline"}
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => setEntryMode("bundle")}
                                    >
                                        <TagIcon className="w-3.5 h-3.5 mr-1" />
                                        Bundle
                                    </Button>
                                </div>

                                {entryMode === "item" ? (
                                    <ItemEntryForm shiftClaimId={selectedClaim.id} />
                                ) : (
                                    <BundleEntryForm shiftClaimId={selectedClaim.id} />
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right: Transaction list */}
                    <div className="lg:col-span-2">
                        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3 font-heading">
                            {selectedClaim
                                ? `Transactions — ${SHIFT_TYPE_LABELS[selectedClaim.shift.shiftType] ?? selectedClaim.shift.shiftType}`
                                : "Transactions"}
                        </p>

                        {!selectedClaim && (
                            <div className="border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                                Select a shift to view transactions.
                            </div>
                        )}

                        {selectedClaim && loadingSales && (
                            <p className="text-sm text-muted-foreground">Loading…</p>
                        )}

                        {selectedClaim && sales && sales.length === 0 && (
                            <div className="border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                                No transactions yet. Add an item to get started.
                            </div>
                        )}

                        <div className="space-y-2">
                            {sales?.map((sale) => (
                                <SaleCard key={sale.id} sale={sale} showVoid />
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}