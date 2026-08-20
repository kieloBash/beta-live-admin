// app/(protected)/admin/items/page.tsx

"use client"

import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useItems } from "@/features/items"
import { ReconciliationTable } from "@/features/items/components/reconciliation-table"
import { useUsers } from "@/features/users"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useState } from "react"

const STATUS_OPTIONS = [
    { value: "all", label: "All statuses" },
    { value: "PENDING", label: "Pending" },
    { value: "COMPLETED", label: "Completed" },
    { value: "SOLD_CONFIRMED", label: "Sold Confirmed" },
    { value: "JOYJOY", label: "JoyJoy" },
    { value: "RETURNED_TO_SELLER", label: "Returned to Seller" },
]

export default function AdminItemsPage() {
    const [search, setSearch] = useState("")
    const [buyerSearch, setBuyerSearch] = useState("")
    const [statusFilter, setStatusFilter] = useState("COMPLETED")
    const [sellerFilter, setSellerFilter] = useState("all")

    const debouncedBuyerSearch = useDebouncedValue(buyerSearch, 300)

    const { data: users } = useUsers()
    const sellers = users?.filter((u) => u.role === "SELLER") ?? []

    const { data: items, isLoading } = useItems({
        status: statusFilter === "all" ? undefined : statusFilter,
        sellerId: sellerFilter === "all" ? undefined : sellerFilter,
        search: search || undefined,
        buyerSearch: debouncedBuyerSearch || undefined,
    })

    return (
        <div className="px-6 py-10 max-w-7xl mx-auto">

            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-foreground font-heading">
                    Reconciliation
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Review and confirm item statuses against platform orders.
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-4">
                <Input
                    placeholder="Search by item or category…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="max-w-xs"
                />
                <Input
                    placeholder="Search by buyer name…"
                    value={buyerSearch}
                    onChange={(e) => setBuyerSearch(e.target.value)}
                    className="max-w-xs"
                />
                <Select value={statusFilter} onValueChange={(e) => setStatusFilter(e!)}>
                    <SelectTrigger className="w-44">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                            <SelectItem key={s.value} value={s.value}>
                                {s.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={sellerFilter} onValueChange={(e) => setSellerFilter(e!)}>
                    <SelectTrigger className="w-44">
                        <SelectValue placeholder="All sellers" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All sellers</SelectItem>
                        {sellers.map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                                {s.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {isLoading && (
                <p className="text-sm text-muted-foreground">Loading items…</p>
            )}

            {items && <ReconciliationTable items={items} />}

        </div>
    )
}