// app/(protected)/admin/payroll/page.tsx

"use client"

import { useState } from "react"
import { usePayroll, exportPayrollCSV } from "@/features/payroll/hooks/use-payroll"
import { useUsers } from "@/features/users"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { DownloadIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// Default to current month
function getDefaultDates() {
    const now = new Date()
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return {
        dateFrom: firstDay.toISOString().split("T")[0],
        dateTo: lastDay.toISOString().split("T")[0],
    }
}

export default function AdminPayrollPage() {
    const defaults = getDefaultDates()
    const [dateFrom, setDateFrom] = useState(defaults.dateFrom)
    const [dateTo, setDateTo] = useState(defaults.dateTo)
    const [sellerFilter, setSellerFilter] = useState("all")
    const [expandedSeller, setExpandedSeller] = useState<string | null>(null)
    const [exporting, setExporting] = useState(false)

    const { data: users } = useUsers()
    const sellers = users?.filter((u) => u.role === "SELLER") ?? []

    const { data: payroll, isLoading } = usePayroll({
        dateFrom,
        dateTo,
        sellerId: sellerFilter === "all" ? undefined : sellerFilter,
    })

    async function handleExport() {
        setExporting(true)
        try {
            await exportPayrollCSV({
                dateFrom,
                dateTo,
                sellerId: sellerFilter === "all" ? undefined : sellerFilter,
            })
        } finally {
            setExporting(false)
        }
    }

    return (
        <div className="px-6 py-10 max-w-5xl mx-auto space-y-8">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">Payroll</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Commission summary per seller for the selected period.
                    </p>
                </div>
                <Button
                    variant="outline"
                    onClick={handleExport}
                    disabled={exporting || !payroll}
                >
                    <DownloadIcon className="w-4 h-4 mr-1.5" />
                    {exporting ? "Exporting…" : "Export CSV"}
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
            </div>

            {/* Grand totals */}
            {payroll && (
                <div className="grid grid-cols-2 gap-3">
                    <div className="border border-border p-4">
                        <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                            Total revenue
                        </p>
                        <p className="text-3xl font-bold text-foreground font-heading mt-1">
                            ₱{payroll.grandTotalRevenue.toLocaleString("en-PH")}
                        </p>
                    </div>
                    <div className="border border-border p-4">
                        <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                            Total commission payable
                        </p>
                        <p className="text-3xl font-bold text-primary font-heading mt-1">
                            ₱{payroll.grandTotalCommission.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                </div>
            )}

            {isLoading && (
                <p className="text-sm text-muted-foreground">Computing payroll…</p>
            )}

            {/* Per-seller breakdown */}
            {payroll && payroll.entries.length === 0 && (
                <div className="border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                    No sales data for the selected period.
                </div>
            )}

            <div className="space-y-3">
                {payroll?.entries.map((entry) => {
                    const isExpanded = expandedSeller === entry.seller.id
                    const commissionPct = entry.seller.commissionRate
                        ? `${(Number(entry.seller.commissionRate) * 100).toFixed(1)}%`
                        : "No rate set"

                    return (
                        <div key={entry.seller.id} className="border border-border">
                            {/* Seller header */}
                            <button
                                type="button"
                                className="w-full text-left px-4 py-4 hover:bg-muted/20 transition-colors"
                                onClick={() => setExpandedSeller(isExpanded ? null : entry.seller.id)}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-foreground">{entry.seller.name}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            @{entry.seller.username} · {commissionPct} commission
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="text-xs text-muted-foreground">Shifts</p>
                                            <p className="font-semibold text-foreground">{entry.shiftsWorked}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-muted-foreground">Items</p>
                                            <p className="font-semibold text-foreground">{entry.itemsSold}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-muted-foreground">Revenue</p>
                                            <p className="font-semibold text-foreground">
                                                ₱{entry.totalRevenue.toLocaleString("en-PH")}
                                            </p>
                                        </div>
                                        <div className="text-right min-w-[80px]">
                                            <p className="text-xs text-muted-foreground">Commission</p>
                                            <p className="font-bold text-primary">
                                                ₱{entry.totalCommission.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                                            </p>
                                        </div>
                                        {isExpanded ? (
                                            <ChevronUpIcon className="w-4 h-4 text-muted-foreground" />
                                        ) : (
                                            <ChevronDownIcon className="w-4 h-4 text-muted-foreground" />
                                        )}
                                    </div>
                                </div>
                            </button>

                            {/* Sale breakdown */}
                            {isExpanded && (
                                <div className="border-t border-border">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-border bg-muted/30">
                                                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Date</th>
                                                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Shift</th>
                                                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Sale revenue</th>
                                                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Commission</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {entry.sales.map((sale) => (
                                                <tr key={sale.id} className="border-b border-border last:border-0 hover:bg-muted/10">
                                                    <td className="px-4 py-2 text-foreground">{sale.date}</td>
                                                    <td className="px-4 py-2 text-muted-foreground capitalize">
                                                        {sale.shiftType.toLowerCase()}
                                                    </td>
                                                    <td className="px-4 py-2 font-medium text-foreground">
                                                        ₱{Number(sale.totalAmount).toLocaleString("en-PH")}
                                                    </td>
                                                    <td className="px-4 py-2 text-primary font-medium">
                                                        {sale.commissionAmount
                                                            ? `₱${Number(sale.commissionAmount).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`
                                                            : <span className="text-muted-foreground">—</span>}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            <tr className="border-t border-border bg-muted/20">
                                                <td colSpan={2} className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                                                    Total
                                                </td>
                                                <td className="px-4 py-2 font-bold text-foreground">
                                                    ₱{entry.totalRevenue.toLocaleString("en-PH")}
                                                </td>
                                                <td className="px-4 py-2 font-bold text-primary">
                                                    ₱{entry.totalCommission.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

        </div>
    )
}