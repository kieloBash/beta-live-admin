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

function getDefaultDates() {
    const now = new Date()
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return {
        dateFrom: firstDay.toISOString().split("T")[0],
        dateTo: lastDay.toISOString().split("T")[0],
    }
}

function fmt(n: number) {
    return `₱${n.toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`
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

    const params = {
        dateFrom,
        dateTo,
        sellerId: sellerFilter === "all" ? undefined : sellerFilter,
    }

    const { data: payroll, isLoading } = usePayroll(params)

    async function handleExport() {
        setExporting(true)
        try {
            await exportPayrollCSV(params)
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
                        Commission and base pay per seller based on{" "}
                        <a href="/admin/commission-brackets" className="text-primary hover:underline">
                            bracket rates
                        </a>
                        . Only <strong>completed</strong> shifts are included.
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
                                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Grand totals */}
            {payroll && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {[
                        { label: "Total Revenue", value: fmt(payroll.grandTotalRevenue) },
                        { label: "Base Pay", value: fmt(payroll.grandTotalBasePay) },
                        { label: "Commission", value: fmt(payroll.grandTotalCommission) },
                        { label: "Cash Bonus", value: fmt(payroll.grandTotalCashBonus) },
                        {
                            label: "Total Payable",
                            value: fmt(payroll.grandTotalPay),
                            highlight: true,
                        },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className={`border p-4 ${stat.highlight
                                ? "border-primary bg-primary/5"
                                : "border-border"
                                }`}
                        >
                            <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                                {stat.label}
                            </p>
                            <p
                                className={`text-xl font-bold font-heading mt-1 ${stat.highlight ? "text-primary" : "text-foreground"
                                    }`}
                            >
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {isLoading && (
                <p className="text-sm text-muted-foreground">Computing payroll…</p>
            )}

            {payroll && payroll.entries.length === 0 && (
                <div className="border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                    No completed shifts for the selected period.
                </div>
            )}

            {/* Per-seller breakdown */}
            <div className="space-y-3">
                {payroll?.entries.map((entry) => {
                    const isExpanded = expandedSeller === entry.seller.id
                    const dailyRate = Number(entry.seller.dailyRate ?? 0)

                    return (
                        <div key={entry.seller.id} className="border border-border">

                            {/* Seller summary row */}
                            <button
                                type="button"
                                className="w-full text-left px-4 py-4 hover:bg-muted/20 transition-colors"
                                onClick={() =>
                                    setExpandedSeller(isExpanded ? null : entry.seller.id)
                                }
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <div className="min-w-0">
                                        <p className="font-semibold text-foreground">
                                            {entry.seller.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            @{entry.seller.username} · daily rate: {fmt(dailyRate)} ·{" "}
                                            bracket: {entry.bracketLabel}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4 shrink-0">
                                        {[
                                            { label: "Shifts", value: entry.shiftsWorked },
                                            { label: "Items", value: entry.itemsSold },
                                            {
                                                label: "Avg/shift",
                                                value: `₱${entry.avgSalesPerShift.toLocaleString("en-PH")}`,
                                            },
                                            { label: "Base pay", value: fmt(entry.basePay) },
                                            { label: "Commission", value: fmt(entry.commissionAmount) },
                                            { label: "Bonus", value: fmt(entry.cashBonus) },
                                        ].map((col) => (
                                            <div key={col.label} className="text-right hidden sm:block">
                                                <p className="text-xs text-muted-foreground">{col.label}</p>
                                                <p className="font-semibold text-foreground text-sm">
                                                    {col.value}
                                                </p>
                                            </div>
                                        ))}
                                        <div className="text-right">
                                            <p className="text-xs text-muted-foreground">Total pay</p>
                                            <p className="font-bold text-primary">{fmt(entry.totalPay)}</p>
                                        </div>
                                        {isExpanded ? (
                                            <ChevronUpIcon className="w-4 h-4 text-muted-foreground" />
                                        ) : (
                                            <ChevronDownIcon className="w-4 h-4 text-muted-foreground" />
                                        )}
                                    </div>
                                </div>
                            </button>

                            {/* Shift breakdown */}
                            {isExpanded && (
                                <div className="border-t border-border">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-border bg-muted/30">
                                                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">
                                                    Date
                                                </th>
                                                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">
                                                    Shift
                                                </th>
                                                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">
                                                    Items
                                                </th>
                                                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">
                                                    Revenue
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {entry.shifts.map((shift) => (
                                                <tr
                                                    key={shift.claimId}
                                                    className="border-b border-border last:border-0 hover:bg-muted/10"
                                                >
                                                    <td className="px-4 py-2.5 text-foreground">
                                                        {shift.date}
                                                    </td>
                                                    <td className="px-4 py-2.5 text-muted-foreground capitalize">
                                                        {shift.shiftType.charAt(0) +
                                                            shift.shiftType.slice(1).toLowerCase()}
                                                    </td>
                                                    <td className="px-4 py-2.5 text-foreground">
                                                        {shift.itemCount}
                                                    </td>
                                                    <td className="px-4 py-2.5 font-medium text-foreground">
                                                        {fmt(shift.revenue)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>

                                        {/* Pay computation */}
                                        <tfoot>
                                            <tr className="border-t border-border bg-muted/20">
                                                <td
                                                    colSpan={3}
                                                    className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                                                >
                                                    Subtotal revenue
                                                </td>
                                                <td className="px-4 py-2 font-bold text-foreground">
                                                    {fmt(entry.totalRevenue)}
                                                </td>
                                            </tr>
                                            <tr className="bg-muted/10">
                                                <td
                                                    colSpan={3}
                                                    className="px-4 py-2 text-xs font-medium text-muted-foreground"
                                                >
                                                    Base pay ({entry.shiftsWorked} shifts × {fmt(dailyRate)})
                                                </td>
                                                <td className="px-4 py-2 font-semibold text-foreground">
                                                    {fmt(entry.basePay)}
                                                </td>
                                            </tr>
                                            <tr className="bg-muted/10">
                                                <td
                                                    colSpan={3}
                                                    className="px-4 py-2 text-xs font-medium text-muted-foreground"
                                                >
                                                    Commission ({(entry.commissionRate * 100).toFixed(2)}% of{" "}
                                                    {fmt(entry.totalRevenue)})
                                                </td>
                                                <td className="px-4 py-2 font-semibold text-foreground">
                                                    {fmt(entry.commissionAmount)}
                                                </td>
                                            </tr>
                                            <tr className="bg-muted/10">
                                                <td
                                                    colSpan={3}
                                                    className="px-4 py-2 text-xs font-medium text-muted-foreground"
                                                >
                                                    Cash bonus (bracket: {entry.bracketLabel})
                                                </td>
                                                <td className="px-4 py-2 font-semibold text-foreground">
                                                    {fmt(entry.cashBonus)}
                                                </td>
                                            </tr>
                                            <tr className="border-t-2 border-border bg-primary/5">
                                                <td
                                                    colSpan={3}
                                                    className="px-4 py-3 font-bold text-foreground"
                                                >
                                                    Total payable
                                                </td>
                                                <td className="px-4 py-3 font-bold text-primary text-base">
                                                    {fmt(entry.totalPay)}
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