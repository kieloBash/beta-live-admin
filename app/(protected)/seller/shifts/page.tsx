// app/(protected)/seller/shifts/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/features/auth"
import type { ShiftRow } from "@/features/shifts"
import { useShifts } from "@/features/shifts"
import { ClaimShiftDialog } from "@/features/shifts/components/claim-shift-dialog"
import { cn } from "@/lib/utils"
import { formatBusinessDate, getWeekDays, getWeekStart } from "@/lib/utils/timezone"
import { AlertTriangleIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useState } from "react"

const SHIFT_TYPE_LABELS = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
}

const SHIFT_TYPE_HOURS = {
    MORNING: "5:00 AM – 10:00 AM",
    AFTERNOON: "11:00 AM – 5:00 PM",
    EVENING: "6:00 PM – 12:00 AM",
}

export default function SellerShiftsPage() {
    const user = useAuthStore((s) => s.user)
    const [weekAnchor, setWeekAnchor] = useState(new Date())
    const [selectedShift, setSelectedShift] = useState<ShiftRow | null>(null)
    const weekDays = getWeekDays(weekAnchor)
    const weekStart = formatBusinessDate(getWeekStart(weekAnchor))

    const { data: shifts, isLoading } = useShifts({ weekStart })

    function prevWeek() {
        const d = new Date(weekAnchor)
        d.setUTCDate(d.getUTCDate() - 7)
        setWeekAnchor(d)
    }

    function nextWeek() {
        const d = new Date(weekAnchor)
        d.setUTCDate(d.getUTCDate() + 7)
        setWeekAnchor(d)
    }

    const weekLabel = `${weekDays[0].toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
    })} – ${weekDays[6].toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
    })}`

    // Group shifts by date
    const shiftsByDate = new Map<string, ShiftRow[]>()
    for (const shift of shifts ?? []) {
        const dateKey = shift.date.split("T")[0]
        if (!shiftsByDate.has(dateKey)) shiftsByDate.set(dateKey, [])
        shiftsByDate.get(dateKey)!.push(shift)
    }

    return (
        <div className="px-6 py-10 max-w-3xl mx-auto">

            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-foreground font-heading">Shifts</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Pick a shift to add invoices to.
                </p>
            </div>

            {/* Week navigator */}
            <div className="flex items-center gap-3 mb-6">
                <Button variant="outline" size="icon" onClick={prevWeek}>
                    <ChevronLeftIcon className="w-4 h-4" />
                </Button>
                <span className="text-sm font-medium text-foreground min-w-[200px] text-center">
                    {weekLabel}
                </span>
                <Button variant="outline" size="icon" onClick={nextWeek}>
                    <ChevronRightIcon className="w-4 h-4" />
                </Button>
            </div>

            {isLoading && (
                <p className="text-sm text-muted-foreground">Loading shifts…</p>
            )}

            {shifts?.length === 0 && (
                <div className="border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
                    No shifts scheduled for this week.
                </div>
            )}

            <div className="space-y-3">
                {weekDays.map((day) => {
                    const dateKey = formatBusinessDate(day)
                    const dayShifts = shiftsByDate.get(dateKey) ?? []
                    if (dayShifts.length === 0) return null

                    return (
                        <div key={dateKey}>
                            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2 font-heading">
                                {day.toLocaleDateString("en-PH", {
                                    weekday: "long",
                                    month: "long",
                                    day: "numeric",
                                })}
                            </p>
                            <div className="space-y-2">
                                {dayShifts.map((shift) => {
                                    const alreadyClaimed = shift.claims.some(
                                        (c) => c.sellerId === user?.id
                                    )
                                    const isAssigned = shift.assignedSellerId === user?.id
                                    const isBackup = !isAssigned && !alreadyClaimed
                                    const isCompleted = shift.status === "COMPLETED"

                                    return (
                                        <div
                                            key={shift.id}
                                            className={cn(
                                                "border border-border p-4 flex items-center justify-between gap-4",
                                                isCompleted && "opacity-50"
                                            )}
                                        >
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm font-medium text-foreground">
                                                        {SHIFT_TYPE_LABELS[shift.shiftType]}
                                                    </p>
                                                    {isAssigned && (
                                                        <span className="text-xs text-primary font-medium">
                                                            assigned to you
                                                        </span>
                                                    )}
                                                    {isBackup && !alreadyClaimed && !isCompleted && (
                                                        <span className="flex items-center gap-1 text-xs text-amber-600">
                                                            <AlertTriangleIcon className="w-3 h-3" />
                                                            backup
                                                        </span>
                                                    )}
                                                    {alreadyClaimed && (
                                                        <span className="text-xs text-green-600 font-medium">
                                                            claimed
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-0.5">
                                                    {SHIFT_TYPE_HOURS[shift.shiftType]}
                                                </p>
                                                {shift.assignedSeller && !isAssigned && (
                                                    <p className="text-xs text-muted-foreground mt-0.5">
                                                        Assigned to {shift.assignedSeller.name}
                                                    </p>
                                                )}
                                            </div>

                                            <Button
                                                size="sm"
                                                variant={alreadyClaimed ? "outline" : "default"}
                                                disabled={isCompleted}
                                                onClick={() => setSelectedShift(shift)}
                                            >
                                                {alreadyClaimed ? "View" : "Claim"}
                                            </Button>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )
                })}
            </div>

            {selectedShift && (
                <ClaimShiftDialog
                    shift={selectedShift}
                    open={!!selectedShift}
                    onClose={() => setSelectedShift(null)}
                />
            )}

        </div>
    )
}