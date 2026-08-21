// app/(protected)/seller/leaderboard/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/features/auth"
import { useLeaderboard } from "@/features/reports/hooks/use-reports"
import { cn } from "@/lib/utils"
import { TrophyIcon } from "lucide-react"
import { useState } from "react"

export default function SellerLeaderboardPage() {
    const user = useAuthStore((s) => s.user)
    const [dateFrom, setDateFrom] = useState("")
    const [dateTo, setDateTo] = useState("")

    const { data: leaderboard, isLoading } = useLeaderboard({
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
    })

    return (
        <div className="px-6 py-10 max-w-3xl mx-auto">

            <div className="flex items-center gap-2 mb-6">
                <TrophyIcon className="w-5 h-5 text-amber-500" />
                <h1 className="text-2xl font-semibold text-foreground font-heading">Leaderboard</h1>
            </div>

            <div className="flex gap-3 flex-wrap mb-6">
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
                        <Button variant="ghost" size="sm" onClick={() => { setDateFrom(""); setDateTo("") }}>Clear</Button>
                    </div>
                )}
            </div>

            {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}

            {leaderboard && (
                <div className="space-y-2">
                    {leaderboard.map((seller, i) => {
                        const isMe = seller.id === user?.id
                        const medals = ["🥇", "🥈", "🥉"]
                        return (
                            <div
                                key={seller.id}
                                className={cn(
                                    "flex items-center gap-4 border px-4 py-3 transition-colors",
                                    isMe
                                        ? "border-primary bg-primary/5"
                                        : "border-border hover:bg-muted/20"
                                )}
                            >
                                <span className="text-xl w-8 text-center">
                                    {medals[i] ?? <span className="text-muted-foreground text-sm font-medium">{i + 1}</span>}
                                </span>
                                <div className="flex-1">
                                    <p className="font-medium text-foreground">
                                        {seller.name}
                                        {isMe && <span className="ml-2 text-xs text-primary">(you)</span>}
                                    </p>
                                    <p className="text-xs text-muted-foreground">@{seller.username}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-foreground">{seller.totalItems} items</p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

        </div>
    )
}