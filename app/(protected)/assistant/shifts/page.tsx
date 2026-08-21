// app/(protected)/assistant/shifts/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { useShifts } from "@/features/shifts"
import { ShiftCalendar } from "@/features/shifts/components/shift-calendar"
import { formatBusinessDate, getWeekDays, getWeekStart } from "@/lib/utils/timezone"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useState } from "react"

export default function AssistantShiftsPage() {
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

    const weekLabel = `${weekDays[0].toLocaleDateString("en-PH", {
        month: "short", day: "numeric",
    })} – ${weekDays[6].toLocaleDateString("en-PH", {
        month: "short", day: "numeric", year: "numeric",
    })}`

    return (
        <div className="px-6 py-10 max-w-7xl mx-auto">

            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-foreground font-heading">Shifts</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Read-only view of the weekly shift schedule.
                </p>
            </div>

            <div className="flex items-center gap-3 mb-4">
                <Button variant="outline" size="icon" onClick={prevWeek}>
                    <ChevronLeftIcon className="w-4 h-4" />
                </Button>
                <button
                    type="button"
                    onClick={() => setWeekAnchor(new Date())}
                    className="text-sm font-medium text-foreground min-w-[200px] text-center hover:text-primary transition-colors"
                >
                    {weekLabel}
                </button>
                <Button variant="outline" size="icon" onClick={nextWeek}>
                    <ChevronRightIcon className="w-4 h-4" />
                </Button>
            </div>

            {isLoading && <p className="text-sm text-muted-foreground">Loading shifts…</p>}
            {error && <p className="text-sm text-destructive">Failed to load shifts.</p>}
            {shifts && <ShiftCalendar shifts={shifts} weekDays={weekDays} isAdmin={false} />}

        </div>
    )
}