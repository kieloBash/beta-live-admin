// features/shifts/components/shift-calendar.tsx

"use client"

import type { ShiftRow } from "@/features/shifts"
import { ShiftBlock } from "./shift-block"
import { cn } from "@/lib/utils"

type Props = {
    shifts: ShiftRow[]
    weekDays: Date[]
    isAdmin?: boolean
}

const SHIFT_TYPES = ["MORNING", "AFTERNOON", "EVENING"] as const
const SHIFT_TYPE_LABELS = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export function ShiftCalendar({ shifts, weekDays, isAdmin }: Props) {
    // Build a lookup map: date string + shiftType → ShiftRow
    const shiftMap = new Map<string, ShiftRow>()
    for (const shift of shifts) {
        const key = `${shift.date.split("T")[0]}_${shift.shiftType}`
        shiftMap.set(key, shift)
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
                <thead>
                    <tr>
                        <th className="w-24 px-3 py-2 text-left text-muted-foreground font-medium border border-border bg-muted/50">
                            Shift
                        </th>
                        {weekDays.map((day, i) => {
                            const isToday =
                                day.toISOString().split("T")[0] ===
                                new Date().toISOString().split("T")[0]
                            return (
                                <th
                                    key={i}
                                    className={cn(
                                        "px-2 py-2 text-center font-medium border border-border",
                                        isToday
                                            ? "bg-primary/10 text-primary"
                                            : "bg-muted/50 text-muted-foreground"
                                    )}
                                >
                                    <div>{DAY_LABELS[i]}</div>
                                    <div className="text-xs font-normal">
                                        {day.toLocaleDateString("en-PH", {
                                            month: "short",
                                            day: "numeric",
                                        })}
                                    </div>
                                </th>
                            )
                        })}
                    </tr>
                </thead>
                <tbody>
                    {SHIFT_TYPES.map((shiftType) => (
                        <tr key={shiftType}>
                            <td className="px-3 py-2 font-medium text-foreground border border-border bg-muted/30">
                                {SHIFT_TYPE_LABELS[shiftType]}
                            </td>
                            {weekDays.map((day, i) => {
                                const dateKey = day.toISOString().split("T")[0]
                                const shift = shiftMap.get(`${dateKey}_${shiftType}`)
                                return (
                                    <td
                                        key={i}
                                        className="border border-border align-top p-0 min-w-[120px]"
                                    >
                                        {shift ? (
                                            <ShiftBlock shift={shift} isAdmin={isAdmin} />
                                        ) : (
                                            <div className="p-3 min-h-[100px] bg-muted/10 text-xs text-muted-foreground/40 flex items-center justify-center">
                                                —
                                            </div>
                                        )}
                                    </td>
                                )
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}