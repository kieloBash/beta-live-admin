// app/(protected)/seller/dashboard/page.tsx

"use client"

import { useAuthStore } from "@/features/auth"
import { useItems } from "@/features/items"
import { useShifts } from "@/features/shifts"
import { formatBusinessDate, getWeekDays, getWeekStart, manilaBusinessDate } from "@/lib/utils/timezone"

const ITEM_STATUS_LABELS: Record<string, string> = {
    PENDING: "Pending",
    COMPLETED: "Completed",
    SOLD_CONFIRMED: "Sold Confirmed",
    JOYJOY: "JoyJoy",
    RETURNED_TO_SELLER: "Returned",
}

const STATUS_COLORS: Record<string, string> = {
    PENDING: "text-muted-foreground",
    COMPLETED: "text-blue-600",
    SOLD_CONFIRMED: "text-green-600",
    JOYJOY: "text-amber-600",
    RETURNED_TO_SELLER: "text-red-600",
}

export default function SellerDashboardPage() {
    const user = useAuthStore((s) => s.user)

    const today = new Date()
    const todayDate = formatBusinessDate(today)
    const weekStart = formatBusinessDate(getWeekStart(today))
    const weekDays = getWeekDays(today)

    // Today's items
    const { data: todayItems } = useItems({
        sellerId: user?.id,
    })

    // Current week shifts
    const { data: shifts } = useShifts({ weekStart, sellerId: user?.id })

    // Filter today's items by date
    const todayManilaDate = manilaBusinessDate(today).toISOString().split("T")[0]
    const todayFiltered = todayItems?.filter((item) => {
        const itemDate = manilaBusinessDate(new Date(item.createdAt))
            .toISOString()
            .split("T")[0]
        return itemDate === todayManilaDate
    }) ?? []

    // Week items
    const weekStart7DaysAgo = manilaBusinessDate(weekDays[0]).toISOString()
    const weekFiltered = todayItems?.filter((item) => {
        return new Date(item.createdAt) >= new Date(weekStart7DaysAgo)
    }) ?? []

    // Count by status
    function countByStatus(items: typeof todayFiltered) {
        const counts: Record<string, number> = {}
        for (const item of items) {
            counts[item.status] = (counts[item.status] ?? 0) + 1
        }
        return counts
    }

    const todayCounts = countByStatus(todayFiltered)
    const weekCounts = countByStatus(weekFiltered)

    // Active shift claims this week
    const myClaims = shifts?.flatMap((s) =>
        s.claims.filter((c) => c.sellerId === user?.id)
    ) ?? []

    const activeClaimsToday = myClaims.filter((c) => {
        const shift = shifts?.find((s) => s.id === c.shiftId)
        if (!shift) return false
        const shiftDate = manilaBusinessDate(new Date(shift.date))
            .toISOString()
            .split("T")[0]
        return shiftDate === todayManilaDate && c.status === "ACTIVE"
    })

    return (
        <div className="px-6 py-10 max-w-4xl mx-auto">

            <div className="mb-8">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading mb-1">
                    {today.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric" })}
                </p>
                <h1 className="text-2xl font-semibold text-foreground font-heading">
                    Welcome back, {user?.name?.split(" ")[0]}
                </h1>
            </div>

            {/* Active shifts today */}
            {activeClaimsToday.length > 0 && (
                <div className="mb-6 px-4 py-3 border border-primary/30 bg-primary/5 text-sm text-primary">
                    You have {activeClaimsToday.length} active shift{activeClaimsToday.length !== 1 ? "s" : ""} today.{" "}
                    <a href="/seller/live" className="underline font-medium">Go to Live →</a>
                </div>
            )}

            {/* Today stats */}
            <div className="mb-8">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading mb-3">
                    Today
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="border border-border p-4 sm:col-span-3">
                        <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                            Total items
                        </p>
                        <p className="text-3xl font-bold text-foreground font-heading mt-1">
                            {todayFiltered.length}
                        </p>
                    </div>
                    {Object.entries(ITEM_STATUS_LABELS).map(([status, label]) => (
                        <div key={status} className="border border-border p-4">
                            <p className="text-xs text-muted-foreground">{label}</p>
                            <p className={`text-2xl font-bold font-heading mt-1 ${STATUS_COLORS[status]}`}>
                                {todayCounts[status] ?? 0}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* This week stats */}
            <div className="mb-8">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading mb-3">
                    This week
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="border border-border p-4 sm:col-span-3">
                        <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                            Total items
                        </p>
                        <p className="text-3xl font-bold text-foreground font-heading mt-1">
                            {weekFiltered.length}
                        </p>
                    </div>
                    {Object.entries(ITEM_STATUS_LABELS).map(([status, label]) => (
                        <div key={status} className="border border-border p-4">
                            <p className="text-xs text-muted-foreground">{label}</p>
                            <p className={`text-2xl font-bold font-heading mt-1 ${STATUS_COLORS[status]}`}>
                                {weekCounts[status] ?? 0}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* This week's shifts */}
            <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading mb-3">
                    Your shifts this week
                </p>
                {myClaims.length === 0 && (
                    <div className="border border-dashed border-border px-6 py-8 text-center text-sm text-muted-foreground">
                        No shifts claimed this week.{" "}
                        <a href="/seller/shifts" className="text-primary underline">Claim one →</a>
                    </div>
                )}
                <div className="space-y-2">
                    {myClaims.map((claim) => {
                        const shift = shifts?.find((s) => s.id === claim.shiftId)
                        if (!shift) return null
                        return (
                            <div
                                key={claim.id}
                                className="flex items-center justify-between border border-border px-4 py-3"
                            >
                                <div>
                                    <p className="text-sm font-medium text-foreground">
                                        {shift.shiftType.charAt(0) + shift.shiftType.slice(1).toLowerCase()}
                                        {claim.isBackup && (
                                            <span className="ml-2 text-xs text-amber-600">(backup)</span>
                                        )}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {new Date(shift.date).toLocaleDateString("en-PH", {
                                            weekday: "short",
                                            month: "short",
                                            day: "numeric",
                                        })}
                                    </p>
                                </div>
                                <span
                                    className={`text-xs font-medium ${claim.status === "ACTIVE" ? "text-primary" : "text-muted-foreground"
                                        }`}
                                >
                                    {claim.status}
                                </span>
                            </div>
                        )
                    })}
                </div>
            </div>

        </div>
    )
}