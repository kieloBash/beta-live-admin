// app/(protected)/admin/shifts/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { useShifts } from "@/features/shifts"
import { BackupAlertBadge } from "@/features/shifts/components/backup-alert-badge"
import { ShiftCalendar } from "@/features/shifts/components/shift-calendar"
import { formatBusinessDate, getWeekDays, getWeekStart } from "@/lib/utils/timezone"
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

export default function AdminShiftsPage() {
    const [weekAnchor, setWeekAnchor] = useState(new Date())
    const weekDays = getWeekDays(weekAnchor)
    const weekStart = formatBusinessDate(getWeekStart(weekAnchor))

    const { data: shifts, isLoading, error } = useShifts({ weekStart })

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

    function goToCurrentWeek() {
        setWeekAnchor(new Date())
    }

    const weekLabel = `${weekDays[0].toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
    })} – ${weekDays[6].toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
    })}`

    return (
        <div className="px-6 py-10 max-w-7xl mx-auto">

            <div className="flex items-center justify-between mb-6">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-2xl font-semibold text-foreground font-heading">
                            Shifts
                        </h1>
                        <BackupAlertBadge />
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                        Weekly shift schedule and seller assignments.
                    </p>
                </div>
                <Button render={
                    <Link href="/admin/shifts/create">
                        <PlusIcon className="w-4 h-4 mr-1" />
                        Create shifts
                    </Link>
                }>
                </Button>
            </div>

            {/* Week navigator */}
            <div className="flex items-center gap-3 mb-4">
                <Button variant="outline" size="icon" onClick={prevWeek}>
                    <ChevronLeftIcon className="w-4 h-4" />
                </Button>
                <button
                    type="button"
                    onClick={goToCurrentWeek}
                    className="text-sm font-medium text-foreground min-w-[200px] text-center hover:text-primary transition-colors"
                >
                    {weekLabel}
                </button>
                <Button variant="outline" size="icon" onClick={nextWeek}>
                    <ChevronRightIcon className="w-4 h-4" />
                </Button>
            </div>

            {isLoading && (
                <p className="text-sm text-muted-foreground">Loading shifts…</p>
            )}

            {error && (
                <p className="text-sm text-destructive">Failed to load shifts.</p>
            )}

            {shifts && (
                <ShiftCalendar shifts={shifts} weekDays={weekDays} isAdmin />
            )}

        </div>
    )
}