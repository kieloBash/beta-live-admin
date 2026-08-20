// app/(protected)/admin/sales/page.tsx

"use client"

import { useState } from "react"
import { useSales } from "@/features/sales"
import { useUsers } from "@/features/users"
import { SaleCard } from "@/features/sales/components/sale-card"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export default function AdminSalesPage() {
    const [sellerFilter, setSellerFilter] = useState("all")
    const { data: users } = useUsers()
    const sellers = users?.filter((u) => u.role === "SELLER") ?? []

    const { data: sales, isLoading } = useSales({
        sellerId: sellerFilter === "all" ? undefined : sellerFilter,
    })

    const totalRevenue = sales?.reduce(
        (sum, s) => sum + Number(s.totalAmount),
        0
    ) ?? 0

    return (
        <div className="px-6 py-10 max-w-5xl mx-auto">

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">
                        Sales
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        All buyer transactions across all shifts.
                    </p>
                </div>
                {sales && (
                    <div className="text-right">
                        <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                            Total
                        </p>
                        <p className="text-2xl font-bold text-foreground font-heading">
                            ₱{totalRevenue.toLocaleString("en-PH")}
                        </p>
                    </div>
                )}
            </div>

            {/* Filters */}
            <div className="mb-4">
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
                <p className="text-sm text-muted-foreground">Loading sales…</p>
            )}

            {sales?.length === 0 && (
                <div className="border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                    No sales recorded yet.
                </div>
            )}

            <div className="space-y-2">
                {sales?.map((sale) => (
                    <SaleCard key={sale.id} sale={sale} showVoid />
                ))}
            </div>

        </div>
    )
}