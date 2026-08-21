// app/(protected)/admin/items/page.tsx

"use client"

import { useState } from "react"
import { useItems } from "@/features/items"
import { useUsers } from "@/features/users"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useAgingCount } from "@/features/reports/hooks/use-reports"
import { ReconciliationTable } from "@/features/items/components/reconciliation-table"
import { Input } from "@/components/ui/input"
import { AlertTriangleIcon } from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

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

    const { data: agingCount } = useAgingCount()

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

            {/* Aging alert */}
            {agingCount && agingCount > 0 ? (
                <div className="flex items-center gap-3 px-4 py-3 border border-orange-200 bg-orange-50 text-orange-800 text-sm mb-4">
                    <AlertTriangleIcon className="w-4 h-4 shrink-0" />
                    <span>
                        {agingCount} item{agingCount !== 1 ? "s have" : " has"} been waiting for reconciliation too long. Consider filtering by "Completed" to address them.
                    </span>
                </div>
            ) : null}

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