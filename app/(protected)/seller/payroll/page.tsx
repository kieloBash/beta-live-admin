// app/(protected)/seller/payroll/page.tsx

"use client"

import { useState } from "react"
import { useAuthStore } from "@/features/auth"
import { usePayroll } from "@/features/payroll/hooks/use-payroll"
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import { Input } from "@/components/ui/input"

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
    return `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function SellerPayrollPage() {
    const user = useAuthStore((s) => s.user)
    const defaults = getDefaultDates()
    const [dateFrom, setDateFrom] = useState(defaults.dateFrom)
    const [dateTo, setDateTo] = useState(defaults.dateTo)
    const [expanded, setExpanded] = useState(true)

    const { data: payroll, isLoading } = usePayroll({
        dateFrom,
        dateTo,
        sellerId: user?.id,
    })

    const entry = payroll?.entries[0]

    return (
        <div className="px-6 py-10 max-w-2xl mx-auto space-y-6">

            <div>
                <h1 className="text-2xl font-semibold text-foreground font-heading">My Payroll</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Your earnings summary for the selected period.
                </p>
            </div>

            {/* Date range */}
            <div className="flex gap-3 flex-wrap">
                <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">From</label>
                    <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-40" />
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">To</label>
                    <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-40" />
                </div>
            </div>

            {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}

            {!isLoading && !entry && (
                <div className="border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                    No completed shifts for this period.
                </div>
            )}

            {entry && (
                <div className="space-y-4">

                    {/* Summary cards — no revenue breakdown shown */}
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { label: "Shifts worked", value: entry.shiftsWorked.toString() },
                            { label: "Items sold", value: entry.confirmedItems.toString() },
                            { label: "Base pay", value: fmt(entry.basePay) },
                            { label: "Commission", value: fmt(entry.commissionAmount) },
                            { label: "Cash bonus", value: fmt(entry.cashBonus) },
                            { label: "Total payable", value: fmt(entry.totalPay), highlight: true },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className={`border p-4 ${stat.highlight ? "border-primary bg-primary/5 col-span-2" : "border-border"}`}
                            >
                                <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                                    {stat.label}
                                </p>
                                <p className={`text-xl font-bold font-heading mt-1 ${stat.highlight ? "text-primary" : "text-foreground"}`}>
                                    {stat.value}
                                </p>
                            </div>
                        ))}
                    </div>

                    <p className="text-xs text-muted-foreground px-1">
                        Bracket: {entry.bracketLabel} · Avg sales/shift: ₱{entry.avgSalesPerShift.toLocaleString("en-PH")}
                    </p>

                    {/* Shift breakdown */}
                    <div className="border border-border">
                        <button
                            type="button"
                            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-muted/20"
                            onClick={() => setExpanded(!expanded)}
                        >
                            <span className="text-sm font-medium text-foreground">
                                Shift breakdown
                            </span>
                            {expanded
                                ? <ChevronUpIcon className="w-4 h-4 text-muted-foreground" />
                                : <ChevronDownIcon className="w-4 h-4 text-muted-foreground" />}
                        </button>
                        {expanded && (
                            <div className="border-t border-border">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-muted/30">
                                            <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Date</th>
                                            <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Shift</th>
                                            <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Items confirmed</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {entry.shifts.map((shift) => (
                                            <tr key={shift.claimId} className="border-b border-border last:border-0 hover:bg-muted/10">
                                                <td className="px-4 py-2.5">{shift.date}</td>
                                                <td className="px-4 py-2.5 text-muted-foreground capitalize">
                                                    {shift.shiftType.charAt(0) + shift.shiftType.slice(1).toLowerCase()}
                                                </td>
                                                <td className="px-4 py-2.5 font-medium text-foreground">
                                                    {shift.confirmedCount}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}