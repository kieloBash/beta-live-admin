// app/(protected)/admin/sales/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    useExportSalesCSV,
    useSales,
    useSalesSummary,
    useTopSellers,
} from "@/features/sales"
import { SaleCard } from "@/features/sales/components/sale-card"
import { useUsers } from "@/features/users"
import { DownloadIcon, TrophyIcon } from "lucide-react"
import { useState } from "react"

const PLATFORM_LABELS: Record<string, string> = {
    SHOPEE: "Shopee",
    TIKTOK: "TikTok",
    FACEBOOK: "Facebook",
    OTHER: "Other",
}

const ITEM_STATUS_OPTIONS = [
    { value: "all", label: "All items" },
    // { value: "PENDING", label: "Pending items" },
    { value: "COMPLETED", label: "Completed items" },
    { value: "SOLD_CONFIRMED", label: "Sold Confirmed" },
    { value: "JOYJOY", label: "JoyJoy" },
    { value: "RETURNED_TO_SELLER", label: "Returned to Seller" },
]

export default function AdminSalesPage() {
    const [sellerFilter, setSellerFilter] = useState("all")
    const [itemStatus, setItemStatus] = useState("all")
    const [dateFrom, setDateFrom] = useState("")
    const [dateTo, setDateTo] = useState("")

    const { data: users } = useUsers()
    const sellers = users?.filter((u) => u.role === "SELLER") ?? []

    const filterParams = {
        sellerId: sellerFilter === "all" ? undefined : sellerFilter,
        itemStatus: itemStatus === "all" ? undefined : itemStatus,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
    }

    const { data: summary } = useSalesSummary(filterParams)
    const { data: topSellers } = useTopSellers({
        dateFrom: filterParams.dateFrom,
        dateTo: filterParams.dateTo,
        itemStatus: filterParams.itemStatus,
    })
    const { data: sales, isLoading } = useSales(filterParams)
    const exportMutation = useExportSalesCSV()

    function handleExport() {
        exportMutation.mutate(filterParams)
    }

    return (
        <div className="px-6 py-10 max-w-6xl mx-auto space-y-8">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">Sales</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        All buyer transactions across all shifts.
                    </p>
                </div>
                <Button
                    variant="outline"
                    onClick={handleExport}
                    disabled={exportMutation.isPending}
                >
                    <DownloadIcon className="w-4 h-4 mr-1.5" />
                    {exportMutation.isPending ? "Exporting…" : "Export CSV"}
                </Button>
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
                    <label className="text-xs text-muted-foreground">Seller</label>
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
                {(dateFrom || dateTo || sellerFilter !== "all" || itemStatus !== "all") && (
                    <div className="flex flex-col justify-end">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setDateFrom("")
                                setDateTo("")
                                setSellerFilter("all")
                                setItemStatus("all")
                            }}
                        >
                            Clear filters
                        </Button>
                    </div>
                )}
            </div>

            {/* Summary stats */}
            {summary && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                        { label: "Total Revenue", value: `₱${summary.totalRevenue.toLocaleString("en-PH")}` },
                        { label: "Total Sales", value: summary.totalSales.toLocaleString() },
                        { label: "Total Items", value: summary.totalItems.toLocaleString() },
                        { label: "Total Freebies", value: summary.totalFreebies.toLocaleString() },
                    ].map((stat) => (
                        <div key={stat.label} className="border border-border p-4">
                            <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                                {stat.label}
                            </p>
                            <p className="text-2xl font-bold text-foreground font-heading mt-1">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {/* Top sellers */}
            {topSellers && topSellers.length > 0 && (
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <TrophyIcon className="w-4 h-4 text-amber-500" />
                        <h2 className="text-base font-semibold text-foreground font-heading">
                            Top sellers
                        </h2>
                    </div>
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
                                {topSellers.map((seller, i) => (
                                    <tr
                                        key={seller.id}
                                        className="border-b border-border last:border-0 hover:bg-muted/20"
                                    >
                                        <td className="px-4 py-2.5 text-muted-foreground font-medium">
                                            {i + 1}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <p className="font-medium text-foreground">{seller.name}</p>
                                            <p className="text-xs text-muted-foreground">@{seller.username}</p>
                                        </td>
                                        <td className="px-4 py-2.5 font-semibold text-foreground">
                                            {seller.totalItems.toLocaleString()}
                                        </td>
                                        <td className="px-4 py-2.5 font-semibold text-foreground">
                                            ₱{seller.totalRevenue.toLocaleString("en-PH")}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <div className="flex flex-wrap gap-1">
                                                {Object.entries(seller.platforms)
                                                    .sort(([, a], [, b]) => b - a)
                                                    .map(([platform, count]) => (
                                                        <span
                                                            key={platform}
                                                            className="text-xs px-1.5 py-0.5 border border-border text-muted-foreground"
                                                        >
                                                            {PLATFORM_LABELS[platform] ?? platform}: {count}
                                                        </span>
                                                    ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Sales list */}
            <div>
                <h2 className="text-base font-semibold text-foreground font-heading mb-3">
                    Transactions
                    {sales && (
                        <span className="text-sm font-normal text-muted-foreground ml-2">
                            ({sales.length})
                        </span>
                    )}
                </h2>

                {isLoading && (
                    <p className="text-sm text-muted-foreground">Loading sales…</p>
                )}

                {!isLoading && sales?.length === 0 && (
                    <div className="border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                        No sales found for the selected filters.
                    </div>
                )}

                <div className="space-y-2">
                    {sales?.map((sale) => (
                        <SaleCard key={sale.id} sale={sale} showVoid />
                    ))}
                </div>
            </div>

        </div>
    )
}