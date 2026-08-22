"use client"

import Link from "next/link"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { format, startOfWeek, addWeeks, subWeeks, isToday } from "date-fns"
import { useShifts, useShiftAlertCount, useAcknowledgeAlert, useRemoveClaim } from "@/features/shifts"
import type { ShiftRow } from "@/features/shifts"
import { ShiftCalendar } from "@/features/shifts/components/shift-calendar"
import { AssignSellerDialog } from "@/features/shifts/components/assign-seller-dialog"
import { getSellerColor, sellerChipStyle } from "@/features/shifts/utils/seller-colors"
import { PageHeader } from "@/components/layout/page-header"
import { Spinner } from "@/components/ui/spinner"
import { Button } from "@/components/ui/button"
import { formatBusinessDate, getWeekDays, getWeekStart } from "@/lib/utils/timezone"
import { staggerContainer, fadeUp } from "@/lib/motion"
import { cn } from "@/lib/utils"
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    CalendarDaysIcon,
    PlusIcon,
    AlertTriangleIcon,
    ChevronDownIcon,
    CheckIcon,
    XIcon,
    SunIcon,
    SunMediumIcon,
    MoonIcon,
    UserIcon,
    ArrowRightIcon,
} from "lucide-react"

// ── constants ─────────────────────────────────────────────────────────────────

const SHIFT_ICONS: Record<string, React.ElementType> = {
    MORNING: SunIcon,
    AFTERNOON: SunMediumIcon,
    EVENING: MoonIcon,
}

const SHIFT_HOURS: Record<string, string> = {
    MORNING: "5–10 AM",
    AFTERNOON: "11 AM–5 PM",
    EVENING: "6 PM–12 AM",
}

// ── week nav ──────────────────────────────────────────────────────────────────

function WeekNav({
    weekDays,
    isCurrentWeek,
    onPrev,
    onNext,
    onToday,
}: {
    weekDays: Date[]
    isCurrentWeek: boolean
    onPrev: () => void
    onNext: () => void
    onToday: () => void
}) {
    const start = weekDays[0]
    const end = weekDays[6]
    const sameMonth = start.getMonth() === end.getMonth()
    const label = `${format(start, "MMM d")} – ${format(end, sameMonth ? "d, yyyy" : "MMM d, yyyy")}`

    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <CalendarDaysIcon size={13} className="text-[oklch(0.553_0.013_58.071)]" />
                <span className="text-sm font-light text-[oklch(0.147_0.004_49.25)]">{label}</span>
                {isCurrentWeek && (
                    <span className="text-[9px] font-bold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)] bg-[oklch(0.518_0.253_323.949/0.08)] px-1.5 py-px">
                        Current
                    </span>
                )}
            </div>
            <div className="flex items-center gap-1">
                <motion.button type="button" onClick={onPrev} whileTap={{ scale: 0.88 }}
                    className="flex size-8 items-center justify-center border border-[oklch(0.923_0.003_48.717)] text-[oklch(0.553_0.013_58.071)] hover:border-[oklch(0.518_0.253_323.949/0.4)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors">
                    <ChevronLeftIcon size={14} />
                </motion.button>
                <AnimatePresence>
                    {!isCurrentWeek && (
                        <motion.button type="button" onClick={onToday}
                            initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.16 }}
                            className="overflow-hidden px-2.5 h-8 text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)] border border-[oklch(0.518_0.253_323.949/0.3)] bg-[oklch(0.518_0.253_323.949/0.04)] hover:bg-[oklch(0.518_0.253_323.949/0.08)] transition-colors whitespace-nowrap">
                            Today
                        </motion.button>
                    )}
                </AnimatePresence>
                <motion.button type="button" onClick={onNext} whileTap={{ scale: 0.88 }}
                    className="flex size-8 items-center justify-center border border-[oklch(0.923_0.003_48.717)] text-[oklch(0.553_0.013_58.071)] hover:border-[oklch(0.518_0.253_323.949/0.4)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors">
                    <ChevronRightIcon size={14} />
                </motion.button>
            </div>
        </div>
    )
}

// ── backup alerts section ─────────────────────────────────────────────────────

function BackupAlertsSection({ shifts }: { shifts: ShiftRow[] }) {
    const [expanded, setExpanded] = useState(true)
    const { data: alertCount = 0 } = useShiftAlertCount()

    const backupClaims = shifts.flatMap(shift =>
        shift.claims
            .filter(c => c.isBackup && !c.alertAcknowledged && c.status === "ACTIVE")
            .map(claim => ({ shift, claim }))
    )

    if (backupClaims.length === 0) return null

    return (
        <motion.div variants={fadeUp} className="border border-amber-200 bg-amber-50/60 overflow-hidden">
            {/* Header */}
            <button
                type="button"
                onClick={() => setExpanded(v => !v)}
                className="flex items-center justify-between w-full px-4 py-3 text-left hover:bg-amber-50 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <AlertTriangleIcon size={13} className="text-amber-600 shrink-0" />
                    <span className="text-xs font-semibold text-amber-800">
                        {backupClaims.length} unacknowledged backup alert{backupClaims.length !== 1 ? "s" : ""}
                    </span>
                </div>
                <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDownIcon size={13} className="text-amber-600" />
                </motion.div>
            </button>

            {/* Claims list */}
            <AnimatePresence>
                {expanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        <div className="flex flex-col divide-y divide-amber-200 border-t border-amber-200">
                            {backupClaims.map(({ shift, claim }) => (
                                <BackupAlertRow
                                    key={claim.id}
                                    shift={shift}
                                    claim={claim}
                                />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}

function BackupAlertRow({
    shift,
    claim,
}: {
    shift: ShiftRow
    claim: ShiftRow["claims"][number]
}) {
    const acknowledgeMutation = useAcknowledgeAlert(shift.id)
    const removeMutation = useRemoveClaim(shift.id)
    const Icon = SHIFT_ICONS[shift.shiftType] ?? SunIcon
    const color = getSellerColor(claim.seller.id)
    const isPending = acknowledgeMutation.isPending || removeMutation.isPending

    return (
        <motion.div
            layout
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-3 px-4 py-3 bg-white/60"
        >
            {/* Seller color dot */}
            <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: color.border }}
            />

            {/* Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-semibold text-[oklch(0.147_0.004_49.25)]">
                        {claim.seller.name}
                    </span>
                    <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                        claimed as backup
                    </span>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                    <Icon size={10} className="text-[oklch(0.553_0.013_58.071)]" />
                    <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                        {shift.shiftType.charAt(0) + shift.shiftType.slice(1).toLowerCase()}
                        {" · "}
                        {format(new Date(shift.date.split("T")[0] + "T00:00:00"), "EEE, MMM d")}
                        {" · "}
                        {SHIFT_HOURS[shift.shiftType]}
                    </span>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 shrink-0">
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    disabled={isPending}
                    onClick={() => acknowledgeMutation.mutate(claim.id)}
                    title="Acknowledge — seller is noted as backup"
                    className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold tracking-wide text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors disabled:opacity-50"
                >
                    <CheckIcon size={10} />
                    OK
                </motion.button>
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    disabled={isPending}
                    onClick={() => removeMutation.mutate(claim.id)}
                    title="Remove backup — TODO: notify seller"
                    className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold tracking-wide text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 transition-colors disabled:opacity-50"
                >
                    <XIcon size={10} />
                    Remove
                </motion.button>
            </div>
        </motion.div>
    )
}

// ── open slots section ────────────────────────────────────────────────────────

function OpenSlotsSection({ shifts }: { shifts: ShiftRow[] }) {
    const [selectedShift, setSelectedShift] = useState<ShiftRow | null>(null)

    const openShifts = shifts.filter(s => s.status === "OPEN")

    if (openShifts.length === 0) return null

    return (
        <motion.div variants={fadeUp}>
            <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.553_0.013_58.071)]">
                    Open slots ({openShifts.length})
                </p>
                <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                    No one has claimed these yet
                </span>
            </div>

            <div className="flex flex-col gap-px bg-[oklch(0.923_0.003_48.717)]">
                {openShifts.map((shift, i) => {
                    const Icon = SHIFT_ICONS[shift.shiftType] ?? SunIcon
                    const shiftDate = new Date(shift.date.split("T")[0] + "T00:00:00")
                    const today = isToday(shiftDate)

                    return (
                        <motion.div
                            key={shift.id}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04 }}
                            className="flex items-center gap-3 bg-white px-4 py-3.5"
                        >
                            <div className="flex size-8 shrink-0 items-center justify-center bg-[oklch(0.985_0.001_106.423)]">
                                <Icon size={14} className="text-[oklch(0.923_0.003_48.717)]" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                        {shift.shiftType.charAt(0) + shift.shiftType.slice(1).toLowerCase()}
                                    </span>
                                    {today && (
                                        <span className="text-[9px] font-bold tracking-widest uppercase text-white bg-[oklch(0.518_0.253_323.949)] px-1.5 py-px">
                                            Today
                                        </span>
                                    )}
                                    {shift.assignedSeller ? (
                                        <span
                                            className="text-[9px] font-medium border px-1.5 py-px"
                                            style={sellerChipStyle(shift.assignedSeller.id)}
                                        >
                                            {shift.assignedSeller.name}
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1 text-[9px] text-[oklch(0.553_0.013_58.071)]">
                                            <UserIcon size={9} />
                                            Unassigned
                                        </span>
                                    )}
                                </div>
                                <p className="text-[10px] text-[oklch(0.553_0.013_58.071)] mt-0.5">
                                    {format(shiftDate, "EEE, MMM d")} · {SHIFT_HOURS[shift.shiftType]}
                                </p>
                            </div>

                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.94 }}
                                onClick={() => setSelectedShift(shift)}
                                className="flex items-center gap-1.5 shrink-0 text-[10px] font-semibold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)] border border-[oklch(0.518_0.253_323.949/0.35)] px-3 py-2 hover:bg-[oklch(0.518_0.253_323.949/0.05)] transition-colors"
                            >
                                Assign
                                <ArrowRightIcon size={10} />
                            </motion.button>
                        </motion.div>
                    )
                })}
            </div>

            {selectedShift && (
                <AssignSellerDialog
                    shift={selectedShift}
                    open={!!selectedShift}
                    onClose={() => setSelectedShift(null)}
                />
            )}
        </motion.div>
    )
}

// ── page ──────────────────────────────────────────────────────────────────────

export default function AdminShiftsPage() {
    const [weekAnchor, setWeekAnchor] = useState(new Date())
    const weekDays = getWeekDays(weekAnchor)
    const weekStart = formatBusinessDate(getWeekStart(weekAnchor))
    const currentWeekStart = formatBusinessDate(getWeekStart(new Date()))
    const isCurrentWeek = weekStart === currentWeekStart

    const { data: shifts = [], isLoading, error } = useShifts({ weekStart })
    const { data: alertCount = 0 } = useShiftAlertCount()

    function handlePrev() {
        setWeekAnchor(d => subWeeks(d, 1))
    }
    function handleNext() {
        setWeekAnchor(d => addWeeks(d, 1))
    }
    function handleToday() {
        setWeekAnchor(new Date())
    }

    return (
        <div className="min-h-full px-6 py-8 lg:px-10 max-w-5xl mx-auto">
            <PageHeader
                label="Schedule"
                title="Shifts"
                description="Weekly shift schedule and seller assignments."
                action={
                    <Link href="/admin/shifts/create">
                        <Button size="sm">
                            <PlusIcon size={13} />
                            Create shifts
                        </Button>
                    </Link>
                }
            />

            <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-8"
            >
                {/* Week navigator */}
                <motion.div variants={fadeUp}>
                    <WeekNav
                        weekDays={weekDays}
                        isCurrentWeek={isCurrentWeek}
                        onPrev={handlePrev}
                        onNext={handleNext}
                        onToday={handleToday}
                    />
                </motion.div>

                {/* Loading */}
                {isLoading && (
                    <div className="flex items-center justify-center py-20">
                        <Spinner size="md" />
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs text-destructive">
                        Failed to load shifts. Please try again.
                    </div>
                )}

                {!isLoading && !error && (
                    <>
                        {/* Backup alerts */}
                        <BackupAlertsSection shifts={shifts} />

                        {/* Open slots */}
                        <OpenSlotsSection shifts={shifts} />

                        {/* Weekly calendar */}
                        <motion.div variants={fadeUp}>
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.553_0.013_58.071)]">
                                    Weekly view
                                </p>
                            </div>
                            <div className="border border-[oklch(0.923_0.003_48.717)] overflow-hidden">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={weekStart}
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={{ duration: 0.18 }}
                                    >
                                        <ShiftCalendar
                                            shifts={shifts}
                                            weekDays={weekDays}
                                            isAdmin
                                        />
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </motion.div>

                        {/* Empty state */}
                        {shifts.length === 0 && (
                            <motion.div
                                variants={fadeUp}
                                className="flex flex-col items-center justify-center py-16 text-center gap-3"
                            >
                                <div className="flex size-12 items-center justify-center bg-[oklch(0.985_0.001_106.423)]">
                                    <CalendarDaysIcon size={22} className="text-[oklch(0.923_0.003_48.717)]" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <p className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                        No shifts scheduled this week
                                    </p>
                                    <p className="text-[11px] font-light text-[oklch(0.553_0.013_58.071)]">
                                        Use{" "}
                                        <Link href="/admin/shifts/create" className="text-[oklch(0.518_0.253_323.949)] underline underline-offset-2">
                                            Create shifts
                                        </Link>
                                        {" "}to add blocks for this week.
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </>
                )}
            </motion.div>
        </div>
    )
}