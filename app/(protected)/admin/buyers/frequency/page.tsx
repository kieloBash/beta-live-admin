// app/(protected)/admin/buyers/frequency/page.tsx

"use client"

import { useState } from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import api from "@/lib/axios"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ShieldOffIcon } from "lucide-react"

type FrequencyEntry = {
    id: string
    name: string
    isBlocked: boolean
    tags: { id: string; name: string }[]
    totalSales: number
    totalSpend: number
    totalItems: number
    avgSpend: number
    lastPurchase: string | null
    memberSince: string
}

function fmt(n: number) {
    return `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function BuyerFrequencyPage() {
    const [dateFrom, setDateFrom] = useState("")
    const [dateTo, setDateTo] = useState("")

    const params = {
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        limit: 50,
    }

    const { data: buyers, isLoading } = useQuery({
        queryKey: ["buyers", "frequency", params],
        queryFn: async () => {
            const { data } = await api.get<{ data: FrequencyEntry[] }>("/buyers/frequency", { params })
            return data.data
        },
    })

    return (
        <div className="px-6 py-10 max-w-5xl mx-auto">

            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-foreground font-heading">
                    Buyer Purchase Frequency
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Ranked by number of purchases. Identify VIPs, frequent buyers, and high-value customers.
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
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

            {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}

            {buyers && (
                <div className="border border-border">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border bg-muted/50">
                                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground w-8">#</th>
                                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Buyer</th>
                                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Purchases</th>
                                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Items</th>
                                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Total spend</th>
                                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Avg/purchase</th>
                                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Last purchase</th>
                            </tr>
                        </thead>
                        <tbody>
                            {buyers.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                                        No data.
                                    </td>
                                </tr>
                            )}
                            {buyers.map((buyer, i) => (
                                <tr key={buyer.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                                    <td className="px-4 py-3 text-muted-foreground font-medium">{i + 1}</td>
                                    <td className="px-4 py-3">
                                        <Link href={`/admin/buyers/${buyer.id}`} className="hover:underline">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-foreground">{buyer.name}</span>
                                                {buyer.isBlocked && (
                                                    <span className="inline-flex items-center gap-0.5 text-xs text-destructive border border-destructive/30 px-1 py-0.5">
                                                        <ShieldOffIcon className="w-2.5 h-2.5" />
                                                        Blocked
                                                    </span>
                                                )}
                                            </div>
                                            {buyer.tags.length > 0 && (
                                                <div className="flex flex-wrap gap-1 mt-0.5">
                                                    {buyer.tags.map((tag) => (
                                                        <span
                                                            key={tag.id}
                                                            className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary border border-primary/20"
                                                        >
                                                            {tag.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-foreground">{buyer.totalSales}</td>
                                    <td className="px-4 py-3 text-foreground">{buyer.totalItems}</td>
                                    <td className="px-4 py-3 font-semibold text-foreground">{fmt(buyer.totalSpend)}</td>
                                    <td className="px-4 py-3 text-muted-foreground">{fmt(buyer.avgSpend)}</td>
                                    <td className="px-4 py-3 text-muted-foreground text-xs">
                                        {buyer.lastPurchase
                                            ? new Date(buyer.lastPurchase).toLocaleDateString("en-PH")
                                            : "—"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}