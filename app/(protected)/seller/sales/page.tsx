// app/(protected)/seller/sales/page.tsx

"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import api from "@/lib/axios"
import type { SaleRow } from "@/features/sales"
import { SaleCard } from "@/features/sales/components/sale-card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

const ITEM_STATUS_OPTIONS = [
    { value: "all", label: "All items" },
    { value: "COMPLETED", label: "Pending reconciliation" },
    { value: "SOLD_CONFIRMED", label: "Sold confirmed" },
    { value: "JOYJOY", label: "JoyJoy" },
    { value: "RETURNED_TO_SELLER", label: "Returned" },
]

export default function SellerSalesPage() {
    const [dateFrom, setDateFrom] = useState("")
    const [dateTo, setDateTo] = useState("")
    const [itemStatus, setItemStatus] = useState("all")

    const params = {
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        itemStatus: itemStatus === "all" ? undefined : itemStatus,
    }

    const { data: sales, isLoading } = useQuery({
        queryKey: ["sales", "my", params],
        queryFn: async () => {
            const { data } = await api.get<{ data: SaleRow[] }>("/sales/my", { params })
            return data.data
        },
    })

    const totalItems = sales?.reduce((sum, s) => sum + s.saleItems.length, 0) ?? 0
    const totalFreebies = sales?.reduce((sum, s) => sum + s.freebieCount, 0) ?? 0
    const hasFilters = dateFrom || dateTo || itemStatus !== "all"

    return (
        <div className="px-6 py-10 max-w-3xl mx-auto space-y-6">

            <div>
                <h1 className="text-2xl font-semibold text-foreground font-heading">
                    My Sales
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Your transaction history across all shifts.
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">From</label>
                    <Input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className="w-40"
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">To</label>
                    <Input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        className="w-40"
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">Item status</label>
                    <Select value={itemStatus} onValueChange={(e) => setItemStatus(e!)}>
                        <SelectTrigger className="w-48">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {ITEM_STATUS_OPTIONS.map((s) => (
                                <SelectItem key={s.value} value={s.value}>
                                    {s.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                {hasFilters && (
                    <div className="flex flex-col justify-end">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setDateFrom("")
                                setDateTo("")
                                setItemStatus("all")
                            }}
                        >
                            Clear
                        </Button>
                    </div>
                )}
            </div>

            {/* Summary — no revenue shown */}
            {sales && sales.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                    {[
                        { label: "Transactions", value: sales.length.toLocaleString() },
                        { label: "Items sold", value: totalItems.toLocaleString() },
                        { label: "Freebies given", value: totalFreebies.toLocaleString() },
                    ].map((stat) => (
                        <div key={stat.label} className="border border-border p-3">
                            <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                                {stat.label}
                            </p>
                            <p className="text-xl font-bold text-foreground font-heading mt-1">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {isLoading && (
                <p className="text-sm text-muted-foreground">Loading sales…</p>
            )}

            {!isLoading && sales?.length === 0 && (
                <div className="border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                    No transactions found.
                </div>
            )}

            <div className="space-y-2">
                {sales?.map((sale) => (
                    <SaleCard key={sale.id} sale={sale} showVoid={false} />
                ))}
            </div>

        </div>
    )
}