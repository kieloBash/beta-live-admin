"use client"

import { useState } from "react"
import type { ShiftRow } from "@/features/shifts"
import { ShiftBlock } from "./shift-block"
import { ShiftDetailDialog } from "./shift-detail-dialog"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { format, isToday } from "date-fns"
import { getSellerColor } from "@/features/shifts/utils/seller-colors"
import { SunIcon, SunMediumIcon, MoonIcon, PlusIcon } from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { useBulkCreateShifts } from "@/features/shifts"
import { useUsers } from "@/features/users"

// ── constants ──────────────────────────────────────────────────────────────────

const SHIFT_TYPES = ["MORNING", "AFTERNOON", "EVENING"] as const
type ShiftType = typeof SHIFT_TYPES[number]

const SHIFT_LABELS: Record<ShiftType, string> = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
}

const SHIFT_HOURS: Record<ShiftType, string> = {
    MORNING: "5 – 10 AM",
    AFTERNOON: "11 AM – 5 PM",
    EVENING: "6 PM – 12 AM",
}

const SHIFT_ICONS: Record<ShiftType, React.ElementType> = {
    MORNING: SunIcon,
    AFTERNOON: SunMediumIcon,
    EVENING: MoonIcon,
}

// ── types ──────────────────────────────────────────────────────────────────────

type Props = {
    shifts: ShiftRow[]
    weekDays: Date[]
    isAdmin?: boolean
}

type QuickSlot = { date: string; shiftType: ShiftType; existing: ShiftRow | null }

// ── helpers ───────────────────────────────────────────────────────────────────

/**
 * Dominant seller for cell border color:
 * first active non-backup claimer → assigned seller → first backup claimer → null
 * Neutral only when shift is truly unclaimed and unassigned.
 */
function getDominantSellerId(shift: ShiftRow): string | null {
    const activeClaims = shift.claims.filter(c => c.status === "ACTIVE")
    const primary = activeClaims.find(c => !c.isBackup)
    const backup = activeClaims.find(c => c.isBackup)
    return primary?.sellerId ?? shift.assignedSellerId ?? backup?.sellerId ?? null
}

// ── quick add dialog ───────────────────────────────────────────────────────────

function QuickAddDialog({ slot, onClose }: { slot: QuickSlot; onClose: () => void }) {
    const { data: users } = useUsers()
    const mutation = useBulkCreateShifts()
    const sellers = users?.filter(u => u.role === "SELLER" && u.isActive) ?? []
    const [sellerId, setSellerId] = useState(slot.existing?.assignedSellerId ?? "")

    const label = `${SHIFT_LABELS[slot.shiftType]} · ${format(new Date(slot.date + "T00:00:00"), "EEE, MMM d")}`
    const isUpdate = !!slot.existing

    function handleSave() {
        mutation.mutate(
            { blocks: [{ date: slot.date, shiftType: slot.shiftType, assignedSellerId: sellerId || null }] },
            { onSuccess: onClose }
        )
    }

    return (
        <Dialog open onOpenChange={o => !o && onClose()}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>{isUpdate ? "Update shift" : "Add shift slot"}</DialogTitle>
                    <DialogDescription>{label}</DialogDescription>
                </DialogHeader>

                {isUpdate && (
                    <p className="text-xs text-[oklch(0.553_0.013_58.071)] bg-[oklch(0.985_0.001_106.423)] border border-[oklch(0.923_0.003_48.717)] px-3 py-2">
                        This slot already exists. Saving will update the assigned seller only.
                    </p>
                )}

                <Field>
                    <FieldLabel>Assigned seller</FieldLabel>
                    <Select value={sellerId} onValueChange={v => setSellerId(v!)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Unassigned" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="">Unassigned</SelectItem>
                            {sellers.map(s => (
                                <SelectItem key={s.id} value={s.id}>
                                    <span className="flex items-center gap-2">
                                        <span className="size-2 rounded-full shrink-0"
                                            style={{ backgroundColor: getSellerColor(s.id).border }} />
                                        {s.name}
                                    </span>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>

                {mutation.error && (
                    <p className="text-xs text-destructive">
                        {mutation.error instanceof Error ? mutation.error.message : "Something went wrong"}
                    </p>
                )}

                <div className="flex gap-2 pt-1">
                    <Button onClick={handleSave} disabled={mutation.isPending} className="flex-1">
                        {mutation.isPending ? "Saving…" : isUpdate ? "Update" : "Add slot"}
                    </Button>
                    <Button variant="outline" onClick={onClose} disabled={mutation.isPending} className="flex-1">
                        Cancel
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

// ── desktop horizontal table ───────────────────────────────────────────────────

function DesktopCalendar({ shifts, weekDays, isAdmin, onQuickAdd }: {
    shifts: ShiftRow[]
    weekDays: Date[]
    isAdmin?: boolean
    onQuickAdd: (slot: QuickSlot) => void
}) {
    const [detailShift, setDetailShift] = useState<ShiftRow | null>(null)

    const shiftMap = new Map<string, ShiftRow>()
    for (const shift of shifts) {
        shiftMap.set(`${shift.date.split("T")[0]}_${shift.shiftType}`, shift)
    }

    return (
        <>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse" style={{ minWidth: "760px" }}>
                    <thead>
                        <tr>
                            {/* Shift label column */}
                            <th className="w-32 border border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)] px-3 py-3 text-left align-top">
                                <span className="text-[9px] font-semibold tracking-[0.16em] uppercase text-[oklch(0.553_0.013_58.071)]">
                                    Shift
                                </span>
                            </th>

                            {weekDays.map((day, i) => {
                                const today = isToday(day)
                                return (
                                    <th key={i} className={cn(
                                        "border border-[oklch(0.923_0.003_48.717)] px-2 py-3 text-center min-w-[130px]",
                                        today ? "bg-[oklch(0.518_0.253_323.949/0.06)]" : "bg-[oklch(0.985_0.001_106.423)]"
                                    )}>
                                        <div className={cn(
                                            "text-xs font-semibold",
                                            today ? "text-[oklch(0.518_0.253_323.949)]" : "text-[oklch(0.147_0.004_49.25)]"
                                        )}>
                                            {format(day, "EEE")}
                                        </div>
                                        <div className={cn(
                                            "text-[11px] font-light",
                                            today ? "text-[oklch(0.518_0.253_323.949)]" : "text-[oklch(0.553_0.013_58.071)]"
                                        )}>
                                            {format(day, "MMM d")}
                                        </div>
                                        {today && (
                                            <div className="flex justify-center mt-1">
                                                <span className="size-1 rounded-full bg-[oklch(0.518_0.253_323.949)]" />
                                            </div>
                                        )}
                                    </th>
                                )
                            })}
                        </tr>
                    </thead>

                    <tbody>
                        {SHIFT_TYPES.map(shiftType => {
                            const Icon = SHIFT_ICONS[shiftType]
                            return (
                                <tr key={shiftType}>
                                    {/* Row label with hours */}
                                    <td className="border border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)] px-3 py-3 align-top">
                                        <div className="flex items-center gap-1.5 mb-0.5">
                                            <Icon size={12} className="text-[oklch(0.553_0.013_58.071)] shrink-0" />
                                            <span className="text-xs font-semibold text-[oklch(0.147_0.004_49.25)]">
                                                {SHIFT_LABELS[shiftType]}
                                            </span>
                                        </div>
                                        <span className="text-[10px] text-[oklch(0.923_0.003_48.717)] pl-[18px]">
                                            {SHIFT_HOURS[shiftType]}
                                        </span>
                                    </td>

                                    {weekDays.map((day, i) => {
                                        const dateKey = format(day, "yyyy-MM-dd")
                                        const key = `${dateKey}_${shiftType}`
                                        const shift = shiftMap.get(key)
                                        const today = isToday(day)

                                        // Cell left border from dominant seller
                                        const dominantId = shift ? getDominantSellerId(shift) : null
                                        const borderColor = dominantId ? getSellerColor(dominantId).border : undefined

                                        return (
                                            <td
                                                key={i}
                                                className={cn(
                                                    "border border-[oklch(0.923_0.003_48.717)] align-top p-0",
                                                    !shift && today && "bg-[oklch(0.518_0.253_323.949/0.02)]"
                                                )}
                                                style={borderColor ? {
                                                    borderLeftWidth: "3px",
                                                    borderLeftColor: borderColor,
                                                } : {}}
                                            >
                                                {shift ? (
                                                    <ShiftBlock
                                                        shift={shift}
                                                        onClick={() => setDetailShift(shift)}
                                                    />
                                                ) : (
                                                    <div className="min-h-[90px] flex items-center justify-center">
                                                        {isAdmin ? (
                                                            <motion.button
                                                                type="button"
                                                                whileTap={{ scale: 0.9 }}
                                                                onClick={() => onQuickAdd({ date: dateKey, shiftType, existing: null })}
                                                                className="flex items-center gap-1 text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.923_0.003_48.717)] border border-dashed border-[oklch(0.923_0.003_48.717)] px-2 py-1.5 hover:border-[oklch(0.518_0.253_323.949/0.5)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors"
                                                            >
                                                                <PlusIcon size={9} />
                                                                Add
                                                            </motion.button>
                                                        ) : (
                                                            <span className="text-[10px] text-[oklch(0.923_0.003_48.717)]">—</span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                        )
                                    })}
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Detail dialog */}
            {detailShift && (
                <ShiftDetailDialog
                    shift={detailShift}
                    open={!!detailShift}
                    onClose={() => setDetailShift(null)}
                    isAdmin={isAdmin}
                />
            )}
        </>
    )
}

// ── mobile vertical strip ──────────────────────────────────────────────────────

function MobileCalendar({ shifts, weekDays, isAdmin, onQuickAdd }: {
    shifts: ShiftRow[]
    weekDays: Date[]
    isAdmin?: boolean
    onQuickAdd: (slot: QuickSlot) => void
}) {
    const [detailShift, setDetailShift] = useState<ShiftRow | null>(null)

    const shiftMap = new Map<string, ShiftRow>()
    for (const shift of shifts) {
        shiftMap.set(`${shift.date.split("T")[0]}_${shift.shiftType}`, shift)
    }

    return (
        <>
            <div className="flex flex-col divide-y divide-[oklch(0.923_0.003_48.717)]">
                {weekDays.map((day, dayIdx) => {
                    const dateKey = format(day, "yyyy-MM-dd")
                    const today = isToday(day)

                    return (
                        <motion.div
                            key={dateKey}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: dayIdx * 0.04 }}
                            className={cn("flex", today && "bg-[oklch(0.518_0.253_323.949/0.015)]")}
                        >
                            {/* Day column */}
                            <div className={cn(
                                "flex shrink-0 flex-col items-center justify-start pt-4 w-14 pb-3 border-r border-[oklch(0.923_0.003_48.717)]",
                                today ? "bg-[oklch(0.518_0.253_323.949/0.06)]" : "bg-white"
                            )}>
                                <span className={cn(
                                    "text-[9px] font-semibold tracking-widest uppercase",
                                    today ? "text-[oklch(0.518_0.253_323.949)]" : "text-[oklch(0.553_0.013_58.071)]"
                                )}>
                                    {format(day, "EEE")}
                                </span>
                                <span className={cn(
                                    "text-lg font-light leading-tight mt-0.5",
                                    today ? "text-[oklch(0.518_0.253_323.949)]" : "text-[oklch(0.147_0.004_49.25)]"
                                )}>
                                    {format(day, "d")}
                                </span>
                                {today && <span className="size-1 rounded-full bg-[oklch(0.518_0.253_323.949)] mt-1" />}
                            </div>

                            {/* Shifts */}
                            <div className="flex-1 flex flex-col divide-y divide-[oklch(0.923_0.003_48.717)]">
                                {SHIFT_TYPES.map(shiftType => {
                                    const Icon = SHIFT_ICONS[shiftType]
                                    const key = `${dateKey}_${shiftType}`
                                    const shift = shiftMap.get(key)
                                    const dominantId = shift ? getDominantSellerId(shift) : null
                                    const borderColor = dominantId ? getSellerColor(dominantId).border : undefined

                                    return (
                                        <div
                                            key={shiftType}
                                            className="flex gap-3 px-3 py-3 bg-white"
                                            style={borderColor ? { borderLeftWidth: "3px", borderLeftColor: borderColor } : {}}
                                        >
                                            {/* Shift type label */}
                                            <div className="flex flex-col items-start gap-0.5 w-16 shrink-0 pt-0.5">
                                                <div className="flex items-center gap-1">
                                                    <Icon size={11} className={shift ? "text-[oklch(0.518_0.253_323.949)]" : "text-[oklch(0.923_0.003_48.717)]"} />
                                                    <span className={cn(
                                                        "text-[10px] font-semibold",
                                                        shift ? "text-[oklch(0.147_0.004_49.25)]" : "text-[oklch(0.923_0.003_48.717)]"
                                                    )}>
                                                        {SHIFT_LABELS[shiftType].slice(0, 3)}
                                                    </span>
                                                </div>
                                                <span className="text-[9px] text-[oklch(0.923_0.003_48.717)] leading-tight">
                                                    {SHIFT_HOURS[shiftType].split("–")[0].trim()}
                                                </span>
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                {shift ? (
                                                    <ShiftBlock
                                                        shift={shift}
                                                        onClick={() => setDetailShift(shift)}
                                                    />
                                                ) : (
                                                    <div className="flex items-center h-8">
                                                        {isAdmin ? (
                                                            <motion.button
                                                                type="button"
                                                                whileTap={{ scale: 0.9 }}
                                                                onClick={() => onQuickAdd({ date: dateKey, shiftType, existing: null })}
                                                                className="flex items-center gap-1 text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.923_0.003_48.717)] border border-dashed border-[oklch(0.923_0.003_48.717)] px-2 py-1 hover:border-[oklch(0.518_0.253_323.949/0.5)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors"
                                                            >
                                                                <PlusIcon size={9} />
                                                                Add
                                                            </motion.button>
                                                        ) : (
                                                            <span className="text-[10px] text-[oklch(0.923_0.003_48.717)]">—</span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </motion.div>
                    )
                })}
            </div>

            {detailShift && (
                <ShiftDetailDialog
                    shift={detailShift}
                    open={!!detailShift}
                    onClose={() => setDetailShift(null)}
                    isAdmin={isAdmin}
                />
            )}
        </>
    )
}

// ── main export ────────────────────────────────────────────────────────────────

export function ShiftCalendar({ shifts, weekDays, isAdmin }: Props) {
    const [quickSlot, setQuickSlot] = useState<QuickSlot | null>(null)

    return (
        <>
            {/* Desktop — horizontal table */}
            <div className="hidden md:block">
                <DesktopCalendar
                    shifts={shifts}
                    weekDays={weekDays}
                    isAdmin={isAdmin}
                    onQuickAdd={setQuickSlot}
                />
            </div>

            {/* Mobile — vertical strip */}
            <div className="md:hidden">
                <MobileCalendar
                    shifts={shifts}
                    weekDays={weekDays}
                    isAdmin={isAdmin}
                    onQuickAdd={setQuickSlot}
                />
            </div>

            {quickSlot && (
                <QuickAddDialog slot={quickSlot} onClose={() => setQuickSlot(null)} />
            )}
        </>
    )
}