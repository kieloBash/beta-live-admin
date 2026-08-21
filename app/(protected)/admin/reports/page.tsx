// app/(protected)/admin/reports/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLeaderboard, usePlatformReport } from "@/features/reports/hooks/use-reports"
import { useState } from "react"

const PLATFORM_LABELS: Record<string, string> = {
    SHOPEE: "Shopee",
    TIKTOK: "TikTok",
    FACEBOOK: "Facebook",
    OTHER: "Other",
}

const STATUS_LABELS: Record<string, string> = {
    PENDING: "Pending",
    COMPLETED: "Completed",
    SOLD_CONFIRMED: "Sold Confirmed",
    JOYJOY: "JoyJoy",
    RETURNED_TO_SELLER: "Returned",
}

const STATUS_COLORS: Record<string, string> = {
    PENDING: "bg-muted text-muted-foreground",
    COMPLETED: "bg-blue-100 text-blue-700",
    SOLD_CONFIRMED: "bg-green-100 text-green-700",
    JOYJOY: "bg-amber-100 text-amber-700",
    RETURNED_TO_SELLER: "bg-red-100 text-red-700",
}

export default function AdminReportsPage() {
    const [dateFrom, setDateFrom] = useState("")
    const [dateTo, setDateTo] = useState("")

    const params = {
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
    }

    const { data: platforms, isLoading: loadingPlatforms } = usePlatformReport(params)
    const { data: leaderboard, isLoading: loadingLeaderboard } = useLeaderboard(params)

    return (
        <div className="px-6 py-10 max-w-6xl mx-auto space-y-10">

            <div>
                <h1 className="text-2xl font-semibold text-foreground font-heading">Reports</h1>
                <p className="text-sm text-muted-foreground mt-1">Platform performance and seller leaderboard.</p>
            </div>

            {/* Date filters */}
            <div className="flex gap-3 flex-wrap">
                <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">From</label>
                    <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-40" />
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">To</label>
                    <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-40" />
                </div>
                {(dateFrom || dateTo) && (
                    <div className="flex flex-col justify-end">
                        <Button variant="ghost" size="sm" onClick={() => { setDateFrom(""); setDateTo("") }}>
                            Clear
                        </Button>
                    </div>
                )}
            </div>

            {/* Platform performance */}
            <div>
                <h2 className="text-base font-semibold text-foreground font-heading mb-3">Platform performance</h2>
                {loadingPlatforms && <p className="text-sm text-muted-foreground">Loading…</p>}
                {platforms && (
                    <div className="border border-border">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/50">
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Platform</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Total items</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Revenue</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">By status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {platforms.length === 0 && (
                                    <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No data.</td></tr>
                                )}
                                {platforms.map((p) => (
                                    <tr key={p.platform} className="border-b border-border last:border-0 hover:bg-muted/20">
                                        <td className="px-4 py-3 font-medium text-foreground">
                                            {PLATFORM_LABELS[p.platform] ?? p.platform}
                                        </td>
                                        <td className="px-4 py-3 font-semibold">{p.totalItems.toLocaleString()}</td>
                                        <td className="px-4 py-3 font-semibold">₱{p.totalRevenue.toLocaleString("en-PH")}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {Object.entries(p.byStatus).sort(([, a], [, b]) => b - a).map(([status, count]) => (
                                                    <span
                                                        key={status}
                                                        className={`text-xs px-1.5 py-0.5 rounded-sm ${STATUS_COLORS[status] ?? "bg-muted text-muted-foreground"}`}
                                                    >
                                                        {STATUS_LABELS[status] ?? status}: {count}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Leaderboard */}
            <div>
                <h2 className="text-base font-semibold text-foreground font-heading mb-3">Seller leaderboard</h2>
                {loadingLeaderboard && <p className="text-sm text-muted-foreground">Loading…</p>}
                {leaderboard && (
                    <div className="border border-border">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/50">
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground w-8">#</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Seller</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Items sold</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Revenue</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Platforms</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaderboard.length === 0 && (
                                    <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No data.</td></tr>
                                )}
                                {leaderboard.map((seller, i) => (
                                    <tr key={seller.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                                        <td className="px-4 py-3 text-muted-foreground font-medium">{i + 1}</td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-foreground">{seller.name}</p>
                                            <p className="text-xs text-muted-foreground">@{seller.username}</p>
                                        </td>
                                        <td className="px-4 py-3 font-semibold">{seller.totalItems.toLocaleString()}</td>
                                        <td className="px-4 py-3 font-semibold">₱{seller.totalRevenue.toLocaleString("en-PH")}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {Object.entries(seller.platforms).sort(([, a], [, b]) => b - a).map(([p, c]) => (
                                                    <span key={p} className="text-xs px-1.5 py-0.5 border border-border text-muted-foreground">
                                                        {PLATFORM_LABELS[p] ?? p}: {c}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    )
}