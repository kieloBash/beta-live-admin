"use client"

import { Spinner } from "@/components/ui/spinner"
import { useAuthStore } from "@/features/auth"
import type { ShiftRow } from "@/features/shifts"
import { useShifts } from "@/features/shifts"
import { ClaimShiftDialog } from "@/features/shifts/components/claim-shift-dialog"
import { fadeUp, staggerContainer } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { formatBusinessDate, getWeekDays, getWeekStart } from "@/lib/utils/timezone"
import { compareDesc } from "date-fns"
import { AnimatePresence, motion } from "framer-motion"
import {
    AlertTriangleIcon,
    ArrowRightIcon,
    CalendarDaysIcon,
    CheckCircleIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    LockIcon,
    MoonIcon,
    SunIcon,
    SunMediumIcon,
    UserIcon,
    UsersIcon
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

// ── constants ─────────────────────────────────────────────────────────────────

const SHIFT_ICONS: Record<string, React.ElementType> = {
    MORNING: SunIcon,
    AFTERNOON: SunMediumIcon,
    EVENING: MoonIcon,
}

const SHIFT_HOURS: Record<string, string> = {
    MORNING: "5:00 – 10:00 AM",
    AFTERNOON: "11:00 AM – 5:00 PM",
    EVENING: "6:00 – 12:00 PM",
}

const SHIFT_ORDER = { MORNING: 0, AFTERNOON: 1, EVENING: 2 }

const TABS = [
    { id: "mine", label: "Mine" },
    { id: "available", label: "Available" },
    { id: "calendar", label: "Calendar" },
] as const

type TabId = typeof TABS[number]["id"]

// ── helpers ───────────────────────────────────────────────────────────────────

function offsetWeek(date: Date, delta: number): Date {
    const d = new Date(date)
    d.setUTCDate(d.getUTCDate() + delta * 7)
    return d
}

function weekRangeLabel(weekDays: Date[]): string {
    const start = weekDays[0]
    const end = weekDays[6]
    return `${start.toLocaleDateString("en-PH", { month: "short", day: "numeric" })} – ${end.toLocaleDateString("en-PH", { month: "short", day: "numeric" })}`
}

function isToday(date: Date): boolean {
    const now = new Date()
    return (
        date.getUTCFullYear() === now.getFullYear() &&
        date.getUTCMonth() === now.getMonth() &&
        date.getUTCDate() === now.getDate()
    )
}

// ── sub-components ────────────────────────────────────────────────────────────

function ShiftTypeIcon({ type, active, size = 13 }: {
    type: string
    active?: boolean
    size?: number
}) {
    const Icon = SHIFT_ICONS[type] ?? SunIcon
    return (
        <Icon
            size={size}
            className={active
                ? "text-[oklch(0.518_0.253_323.949)]"
                : "text-[oklch(0.923_0.003_48.717)]"
            }
        />
    )
}

function StatusDot({ status }: { status: string }) {
    const map: Record<string, string> = {
        OPEN: "bg-[oklch(0.923_0.003_48.717)]",
        ACTIVE: "bg-[oklch(0.518_0.253_323.949)]",
        COMPLETED: "bg-[oklch(0.923_0.003_48.717)]",
    }
    return <span className={cn("size-1.5 rounded-full shrink-0", map[status] ?? map.OPEN)} />
}

function BackupBadge() {
    return (
        <span className="flex items-center gap-1 text-[9px] font-semibold tracking-widest uppercase text-amber-600 bg-amber-50 px-1.5 py-0.5">
            <AlertTriangleIcon size={8} />
            Backup
        </span>
    )
}

function OpenBadge() {
    return (
        <span className="text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.553_0.013_58.071)] bg-[oklch(0.985_0.001_106.423)] border border-[oklch(0.923_0.003_48.717)] px-1.5 py-0.5">
            Open
        </span>
    )
}

// ── week nav ──────────────────────────────────────────────────────────────────

function WeekNav({
    weekDays,
    onPrev,
    onNext,
    onToday,
    isCurrentWeek,
}: {
    weekDays: Date[]
    onPrev: () => void
    onNext: () => void
    onToday: () => void
    isCurrentWeek: boolean
}) {
    return (
        <div className="flex items-center justify-between px-5 py-3 bg-white border-b border-[oklch(0.923_0.003_48.717)] shrink-0">
            <div className="flex items-center gap-2">
                <CalendarDaysIcon size={12} className="text-[oklch(0.553_0.013_58.071)]" />
                <span className="text-xs font-light text-[oklch(0.147_0.004_49.25)]">
                    {weekRangeLabel(weekDays)}
                </span>
            </div>
            <div className="flex items-center gap-1">
                <motion.button
                    type="button"
                    onClick={onPrev}
                    whileTap={{ scale: 0.88 }}
                    className="flex size-7 items-center justify-center border border-[oklch(0.923_0.003_48.717)] text-[oklch(0.553_0.013_58.071)] hover:border-[oklch(0.518_0.253_323.949/0.5)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors"
                >
                    <ChevronLeftIcon size={13} />
                </motion.button>

                <AnimatePresence>
                    {!isCurrentWeek && (
                        <motion.button
                            type="button"
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: "auto" }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.16 }}
                            onClick={onToday}
                            className="overflow-hidden px-2 h-7 text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)] border border-[oklch(0.518_0.253_323.949/0.3)] bg-[oklch(0.518_0.253_323.949/0.04)] hover:bg-[oklch(0.518_0.253_323.949/0.08)] transition-colors whitespace-nowrap"
                        >
                            Today
                        </motion.button>
                    )}
                </AnimatePresence>

                <motion.button
                    type="button"
                    onClick={onNext}
                    whileTap={{ scale: 0.88 }}
                    className="flex size-7 items-center justify-center border border-[oklch(0.923_0.003_48.717)] text-[oklch(0.553_0.013_58.071)] hover:border-[oklch(0.518_0.253_323.949/0.5)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors"
                >
                    <ChevronRightIcon size={13} />
                </motion.button>
            </div>
        </div>
    )
}

// ── tab bar ───────────────────────────────────────────────────────────────────

function TabBar({
    active,
    onChange,
    mineCount,
    availableCount,
}: {
    active: TabId
    onChange: (t: TabId) => void
    mineCount: number
    availableCount: number
}) {
    const counts: Partial<Record<TabId, number>> = {
        mine: mineCount,
        available: availableCount,
    }

    return (
        <div className="flex bg-white border-b border-[oklch(0.923_0.003_48.717)] shrink-0">
            {TABS.map((tab) => (
                <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChange(tab.id)}
                    className="relative flex flex-1 items-center justify-center gap-1.5 py-3 text-xs font-semibold tracking-widest uppercase transition-colors"
                >
                    {active === tab.id && (
                        <motion.span
                            layoutId="shift-tab-indicator"
                            className="absolute bottom-0 inset-x-0 h-0.5 bg-[oklch(0.518_0.253_323.949)]"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
                        />
                    )}
                    <span className={active === tab.id
                        ? "text-[oklch(0.518_0.253_323.949)]"
                        : "text-[oklch(0.553_0.013_58.071)]"
                    }>
                        {tab.label}
                    </span>
                    {counts[tab.id] !== undefined && counts[tab.id]! > 0 && (
                        <span className={cn(
                            "flex size-4 items-center justify-center text-[9px] font-bold",
                            active === tab.id
                                ? "bg-[oklch(0.518_0.253_323.949)] text-white"
                                : "bg-[oklch(0.985_0.001_106.423)] text-[oklch(0.553_0.013_58.071)]"
                        )}>
                            {counts[tab.id]}
                        </span>
                    )}
                </button>
            ))}
        </div>
    )
}

// ── mine shift card ───────────────────────────────────────────────────────────

function MyShiftCard({
    shift,
    claim,
    onGoLive,
}: {
    shift: ShiftRow
    claim: ShiftRow["claims"][number]
    onGoLive: () => void
}) {
    const isActive = shift.status === "ACTIVE" && claim.status === "ACTIVE"
    const isCompleted = claim.status === "COMPLETED"

    const dateLabel = `${new Date(shift.date).toLocaleDateString("en-PH", { month: "short", day: "numeric" })}`

    return (
        <motion.div
            variants={fadeUp}
            className={cn(
                "flex items-start gap-3 bg-white border p-4 transition-all",
                isActive
                    ? "border-[oklch(0.518_0.253_323.949/0.35)]"
                    : "border-[oklch(0.923_0.003_48.717)]",
                isCompleted && "opacity-50"
            )}
        >
            {/* Icon col */}
            <div className={cn(
                "flex size-9 shrink-0 items-center justify-center mt-0.5",
                isActive
                    ? "bg-[oklch(0.518_0.253_323.949/0.08)]"
                    : "bg-[oklch(0.985_0.001_106.423)]"
            )}>
                <ShiftTypeIcon type={shift.shiftType} active={isActive} size={15} />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-[oklch(0.147_0.004_49.25)]">
                        {dateLabel} - {shift.shiftType.charAt(0) + shift.shiftType.slice(1).toLowerCase()}
                    </span>
                    {claim.isBackup && <BackupBadge />}
                    {isActive && (
                        <span className="flex items-center gap-1 text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)] bg-[oklch(0.518_0.253_323.949/0.08)] px-1.5 py-0.5">
                            <span className="relative flex size-1.5">
                                <motion.span
                                    animate={{ scale: [1, 1.8, 1], opacity: [1, 0, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    className="absolute inline-flex size-full rounded-full bg-[oklch(0.518_0.253_323.949)] opacity-75"
                                />
                                <span className="relative size-1.5 rounded-full bg-[oklch(0.518_0.253_323.949)]" />
                            </span>
                            Live
                        </span>
                    )}
                    {isCompleted && (
                        <span className="flex items-center gap-1 text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.553_0.013_58.071)]">
                            <CheckCircleIcon size={9} />
                            Done
                        </span>
                    )}
                </div>
                <p className="text-[11px] text-[oklch(0.553_0.013_58.071)] mt-0.5">
                    {SHIFT_HOURS[shift.shiftType]}
                </p>
                {shift.assignedSeller && shift.assignedSeller.id !== claim.sellerId && (
                    <p className="text-[10px] text-[oklch(0.553_0.013_58.071/0.7)] mt-0.5">
                        Assigned to {shift.assignedSeller.name}
                    </p>
                )}
            </div>

            {/* CTA */}
            {isActive && (
                <motion.button
                    type="button"
                    onClick={onGoLive}
                    whileTap={{ scale: 0.94 }}
                    className="flex items-center gap-1.5 shrink-0 bg-gradient-to-r from-[oklch(0.518_0.253_323.949)] to-[oklch(0.592_0.249_0.584)] px-3 py-2 text-[10px] font-semibold tracking-widest uppercase text-white shadow-sm shadow-[oklch(0.518_0.253_323.949/0.3)]"
                >
                    Live
                    <ArrowRightIcon size={10} />
                </motion.button>
            )}
        </motion.div>
    )
}

// ── available shift card ──────────────────────────────────────────────────────

function AvailableShiftCard({
    shift,
    onClaim,
}: {
    shift: ShiftRow
    onClaim: (s: ShiftRow) => void
}) {
    const claimerCount = shift.claims.filter(c => c.status === "ACTIVE").length
    const isOpen = shift.status === "OPEN"

    return (
        <motion.div
            variants={fadeUp}
            className="flex items-start gap-3 bg-white border border-[oklch(0.923_0.003_48.717)] p-4"
        >
            {/* Icon */}
            <div className="flex size-9 shrink-0 items-center justify-center bg-[oklch(0.985_0.001_106.423)] mt-0.5">
                <ShiftTypeIcon type={shift.shiftType} size={15} />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-[oklch(0.147_0.004_49.25)]">
                        {shift.shiftType.charAt(0) + shift.shiftType.slice(1).toLowerCase()}
                    </span>
                    {isOpen ? <OpenBadge /> : (
                        <span className="text-[9px] font-semibold tracking-widest uppercase text-blue-600 bg-blue-50 px-1.5 py-0.5">
                            Active
                        </span>
                    )}
                </div>
                <p className="text-[11px] text-[oklch(0.553_0.013_58.071)] mt-0.5">
                    {SHIFT_HOURS[shift.shiftType]}
                </p>

                {/* Assignment info */}
                <div className="flex items-center gap-3 mt-1.5">
                    {shift.assignedSeller ? (
                        <span className="flex items-center gap-1 text-[10px] text-[oklch(0.553_0.013_58.071)]">
                            <UserIcon size={9} />
                            {shift.assignedSeller.name}
                        </span>
                    ) : (
                        <span className="flex items-center gap-1 text-[10px] text-[oklch(0.553_0.013_58.071)]">
                            <UserIcon size={9} />
                            Unassigned
                        </span>
                    )}
                    {claimerCount > 0 && (
                        <span className="flex items-center gap-1 text-[10px] text-[oklch(0.553_0.013_58.071)]">
                            <UsersIcon size={9} />
                            {claimerCount} claimer{claimerCount !== 1 ? "s" : ""}
                        </span>
                    )}
                </div>

                {/* Backup notice */}
                <p className="text-[10px] font-light text-amber-600 mt-1.5">
                    {shift.assignedSeller
                        ? `Claiming will mark you as backup for ${shift.assignedSeller.name}'s shift`
                        : "Claiming this unassigned shift will mark you as backup"
                    }
                </p>
            </div>

            {/* Claim button */}
            <motion.button
                type="button"
                onClick={() => onClaim(shift)}
                whileTap={{ scale: 0.94 }}
                className="flex items-center gap-1.5 shrink-0 border border-[oklch(0.518_0.253_323.949/0.4)] text-[oklch(0.518_0.253_323.949)] px-3 py-2 text-[10px] font-semibold tracking-widest uppercase hover:bg-[oklch(0.518_0.253_323.949/0.05)] transition-colors"
            >
                Claim
            </motion.button>
        </motion.div>
    )
}

// ── tab: mine ─────────────────────────────────────────────────────────────────

function MineTab({
    shifts,
    userId,
    loading,
    weekDays,
    onGoLive,
}: {
    shifts: ShiftRow[]
    userId: string
    loading: boolean
    weekDays: Date[]
    onGoLive: () => void
}) {
    const [showCompleted, setShowCompleted] = useState(false)

    // Collect my claims per shift
    const myShifts = shifts
        .map((shift) => {
            const claim = shift.claims.find(c => c.sellerId === userId)
            return claim ? { shift, claim } : null
        })
        .filter(Boolean) as { shift: ShiftRow; claim: ShiftRow["claims"][number] }[]

    const active = myShifts.filter(({ claim }) => claim.status === "ACTIVE")
    const completed = myShifts.filter(({ claim }) => claim.status === "COMPLETED")

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Spinner size="md" />
            </div>
        )
    }

    if (myShifts.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center gap-3 px-8"
            >
                <div className="flex size-12 items-center justify-center bg-[oklch(0.985_0.001_106.423)]">
                    <CalendarDaysIcon size={22} className="text-[oklch(0.923_0.003_48.717)]" />
                </div>
                <div className="flex flex-col gap-1">
                    <p className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                        No claimed shifts this week
                    </p>
                    <p className="text-[11px] font-light text-[oklch(0.553_0.013_58.071)]">
                        Head to the{" "}
                        <span className="font-medium text-[oklch(0.518_0.253_323.949)]">Available</span>
                        {" "}tab to claim one.
                    </p>
                </div>
            </motion.div>
        )
    }

    return (
        <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-px bg-[oklch(0.923_0.003_48.717)]"
        >
            {/* Active / upcoming */}
            {active.sort((a, b) => compareDesc(a.shift.date, b.shift.date)).map(({ shift, claim }) => (
                <MyShiftCard
                    key={shift.id}
                    shift={shift}
                    claim={claim}
                    onGoLive={onGoLive}
                />
            ))}

            {/* Completed — collapsible */}
            {completed.length > 0 && (
                <>
                    <motion.button
                        type="button"
                        onClick={() => setShowCompleted(v => !v)}
                        className="flex items-center justify-between bg-white px-4 py-3 text-xs text-[oklch(0.553_0.013_58.071)] hover:bg-[oklch(0.985_0.001_106.423)] transition-colors"
                    >
                        <span className="font-medium tracking-wide">
                            Completed this week ({completed.length})
                        </span>
                        <motion.div
                            animate={{ rotate: showCompleted ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <ChevronDownIcon size={13} />
                        </motion.div>
                    </motion.button>

                    <AnimatePresence>
                        {showCompleted && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22 }}
                                className="overflow-hidden"
                            >
                                <div className="flex flex-col gap-px bg-[oklch(0.923_0.003_48.717)]">
                                    {completed.map(({ shift, claim }) => (
                                        <MyShiftCard
                                            key={shift.id}
                                            shift={shift}
                                            claim={claim}
                                            onGoLive={onGoLive}
                                        />
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            )}
        </motion.div>
    )
}

// ── tab: available ────────────────────────────────────────────────────────────

function AvailableTab({
    allShifts,
    myShifts,
    userId,
    loading,
    weekDays,
    onClaim,
}: {
    allShifts: ShiftRow[]
    myShifts: ShiftRow[]
    userId: string
    loading: boolean
    weekDays: Date[]
    onClaim: (s: ShiftRow) => void
}) {
    // Shifts not claimed by me and not completed
    const myClaimedIds = new Set(
        myShifts
            .filter(s => s.claims.some(c => c.sellerId === userId))
            .map(s => s.id)
    )

    const available = allShifts.filter(shift =>
        !myClaimedIds.has(shift.id) && shift.status !== "COMPLETED"
    )

    // Group by date
    const byDate = new Map<string, ShiftRow[]>()
    for (const shift of available) {
        const key = shift.date.split("T")[0]
        if (!byDate.has(key)) byDate.set(key, [])
        byDate.get(key)!.push(shift)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Spinner size="md" />
            </div>
        )
    }

    if (available.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center gap-3 px-8"
            >
                <div className="flex size-12 items-center justify-center bg-[oklch(0.985_0.001_106.423)]">
                    <LockIcon size={20} className="text-[oklch(0.923_0.003_48.717)]" />
                </div>
                <div className="flex flex-col gap-1">
                    <p className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                        No available shifts
                    </p>
                    <p className="text-[11px] font-light text-[oklch(0.553_0.013_58.071)]">
                        You've claimed everything this week, or no shifts are open.
                    </p>
                </div>
            </motion.div>
        )
    }

    return (
        <div className="flex flex-col gap-6 py-5 px-4">
            {weekDays.sort(compareDesc).map((day) => {
                const key = formatBusinessDate(day)
                const dayShifts = (byDate.get(key) ?? [])
                    .sort((a, b) => SHIFT_ORDER[a.shiftType] - SHIFT_ORDER[b.shiftType])

                if (dayShifts.length === 0) return null

                const today = isToday(day)

                return (
                    <div key={key}>
                        <div className="flex items-center gap-2 mb-3">
                            <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[oklch(0.553_0.013_58.071)]">
                                {day.toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric" })}
                            </p>
                            {today && (
                                <span className="text-[9px] font-bold tracking-widest uppercase text-white bg-[oklch(0.518_0.253_323.949)] px-1.5 py-px">
                                    Today
                                </span>
                            )}
                        </div>
                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            animate="visible"
                            className="flex flex-col gap-px bg-[oklch(0.923_0.003_48.717)]"
                        >
                            {dayShifts.map(shift => (
                                <AvailableShiftCard
                                    key={shift.id}
                                    shift={shift}
                                    onClaim={onClaim}
                                />
                            ))}
                        </motion.div>
                    </div>
                )
            })}
        </div>
    )
}

// ── tab: calendar ─────────────────────────────────────────────────────────────

function CalendarTab({
    allShifts,
    userId,
    loading,
    weekDays,
    onClaim,
    onGoLive,
}: {
    allShifts: ShiftRow[]
    userId: string
    loading: boolean
    weekDays: Date[]
    onClaim: (s: ShiftRow) => void
    onGoLive: () => void
}) {
    // add at top of CalendarTab function body
    const todayRef = useRef<HTMLDivElement>(null)

    const byDate = new Map<string, ShiftRow[]>()
    for (const shift of allShifts) {
        const key = shift.date.split("T")[0]
        if (!byDate.has(key)) byDate.set(key, [])
        byDate.get(key)!.push(shift)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Spinner size="md" />
            </div>
        )
    }

    useEffect(() => {
        if (todayRef.current) {
            todayRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
        }
    }, [])

    return (
        <div className="flex flex-col divide-y divide-[oklch(0.923_0.003_48.717)]">
            {weekDays.map((day, dayIdx) => {
                const key = formatBusinessDate(day)
                const dayShifts = (byDate.get(key) ?? [])
                    .sort((a, b) => SHIFT_ORDER[a.shiftType] - SHIFT_ORDER[b.shiftType])
                const today = isToday(day)

                return (
                    <motion.div
                        key={key}
                        ref={today ? todayRef : null}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: dayIdx * 0.04 }}
                        className={cn(
                            "flex gap-0",
                            today && "bg-[oklch(0.518_0.253_323.949/0.02)]"
                        )}
                    >
                        {/* Day column */}
                        <div className={cn(
                            "flex shrink-0 flex-col items-center justify-start pt-4 w-14 pb-3 border-r border-[oklch(0.923_0.003_48.717)]",
                            today ? "bg-[oklch(0.518_0.253_323.949/0.05)]" : "bg-white"
                        )}>
                            <span className={cn(
                                "text-[9px] font-semibold tracking-widest uppercase",
                                today ? "text-[oklch(0.518_0.253_323.949)]" : "text-[oklch(0.553_0.013_58.071)]"
                            )}>
                                {day.toLocaleDateString("en-PH", { weekday: "short" })}
                            </span>
                            <span className={cn(
                                "text-lg font-light leading-tight mt-0.5",
                                today ? "text-[oklch(0.518_0.253_323.949)]" : "text-[oklch(0.147_0.004_49.25)]"
                            )}>
                                {day.getUTCDate()}
                            </span>
                            {today && (
                                <span className="size-1 rounded-full bg-[oklch(0.518_0.253_323.949)] mt-1" />
                            )}
                        </div>

                        {/* Shifts for this day */}
                        <div className="flex-1 flex flex-col divide-y divide-[oklch(0.923_0.003_48.717)]">
                            {dayShifts.length === 0 ? (
                                <div className="flex items-center px-4 py-4">
                                    <span className="text-[11px] font-light text-[oklch(0.923_0.003_48.717)]">
                                        No shifts
                                    </span>
                                </div>
                            ) : (
                                dayShifts.map(shift => {
                                    const myClaim = shift.claims.find(c => c.sellerId === userId)
                                    const isActive = shift.status === "ACTIVE"
                                    const isMine = !!myClaim
                                    const isCompleted = shift.status === "COMPLETED"
                                    const isAssignedToMe = shift.assignedSellerId === userId

                                    return (
                                        <div
                                            key={shift.id}
                                            className={cn(
                                                "flex items-center gap-3 px-4 py-3 bg-white",
                                                isCompleted && "opacity-50"
                                            )}
                                        >
                                            {/* Status dot */}
                                            <StatusDot status={shift.status} />

                                            {/* Shift icon */}
                                            <ShiftTypeIcon
                                                type={shift.shiftType}
                                                active={isMine && isActive}
                                                size={12}
                                            />

                                            {/* Type + hours */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span className={cn(
                                                        "text-xs font-medium",
                                                        isMine && isActive
                                                            ? "text-[oklch(0.518_0.253_323.949)]"
                                                            : "text-[oklch(0.147_0.004_49.25)]"
                                                    )}>
                                                        {shift.shiftType.charAt(0) + shift.shiftType.slice(1).toLowerCase()}
                                                    </span>

                                                    {/* My claim indicators */}
                                                    {isMine && myClaim.isBackup && <BackupBadge />}
                                                    {isMine && !myClaim.isBackup && (
                                                        <span className="text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)] bg-[oklch(0.518_0.253_323.949/0.08)] px-1.5 py-0.5">
                                                            Claimed
                                                        </span>
                                                    )}
                                                    {isAssignedToMe && !isMine && (
                                                        <span className="text-[9px] font-semibold tracking-widest uppercase text-emerald-600 bg-emerald-50 px-1.5 py-0.5">
                                                            Yours
                                                        </span>
                                                    )}
                                                    {!isMine && shift.status === "OPEN" && <OpenBadge />}
                                                </div>
                                                <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                                    {SHIFT_HOURS[shift.shiftType]}
                                                </span>
                                            </div>

                                            {/* Action */}
                                            {isMine && isActive && (
                                                <motion.button
                                                    type="button"
                                                    onClick={onGoLive}
                                                    whileTap={{ scale: 0.92 }}
                                                    className="flex items-center gap-1 text-[10px] font-semibold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)] shrink-0"
                                                >
                                                    Live <ArrowRightIcon size={9} />
                                                </motion.button>
                                            )}
                                            {!isMine && !isCompleted && (
                                                <motion.button
                                                    type="button"
                                                    onClick={() => onClaim(shift)}
                                                    whileTap={{ scale: 0.92 }}
                                                    className="flex items-center gap-1 text-[10px] font-semibold tracking-widest uppercase text-[oklch(0.553_0.013_58.071)] border border-[oklch(0.923_0.003_48.717)] px-2 py-1 hover:border-[oklch(0.518_0.253_323.949/0.4)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors shrink-0"
                                                >
                                                    Claim
                                                </motion.button>
                                            )}
                                            {isCompleted && (
                                                <CheckCircleIcon size={13} className="text-[oklch(0.923_0.003_48.717)] shrink-0" />
                                            )}
                                        </div>
                                    )
                                })
                            )}
                        </div>
                    </motion.div>
                )
            })}
        </div>
    )
}

// ── page ──────────────────────────────────────────────────────────────────────

export default function SellerShiftsPage() {
    const user = useAuthStore((s) => s.user)
    const [weekAnchor, setWeekAnchor] = useState(new Date())
    const [activeTab, setActiveTab] = useState<TabId>("mine")
    const [prevTab, setPrevTab] = useState<TabId>("mine")
    const [selectedShift, setSelectedShift] = useState<ShiftRow | null>(null)

    const weekDays = getWeekDays(weekAnchor)
    const weekStart = formatBusinessDate(getWeekStart(weekAnchor))
    const today = new Date()
    const currentWeekStart = formatBusinessDate(getWeekStart(today))
    const isCurrentWeek = weekStart === currentWeekStart

    // My shifts only
    const { data: myShifts = [], isLoading: loadingMine } = useShifts({
        weekStart,
        sellerId: user?.id,
    })

    // All shifts for the week (for Available + Calendar tabs)
    const { data: allShifts = [], isLoading: loadingAll } = useShifts({ weekStart })

    function handleTabChange(tab: TabId) {
        setPrevTab(activeTab)
        setActiveTab(tab)
    }

    function handlePrevWeek() {
        setWeekAnchor(d => offsetWeek(d, -1))
    }

    function handleNextWeek() {
        setWeekAnchor(d => offsetWeek(d, 1))
    }

    function handleToday() {
        setWeekAnchor(new Date())
    }

    const tabDirection = TABS.findIndex(t => t.id === activeTab) >
        TABS.findIndex(t => t.id === prevTab) ? 1 : -1

    // Counts for tab badges
    const myActiveCount = myShifts.filter(s =>
        s.claims.some(c => c.sellerId === user?.id && c.status === "ACTIVE")
    ).length

    const myClaimedIds = new Set(
        myShifts
            .filter(s => s.claims.some(c => c.sellerId === user?.id))
            .map(s => s.id)
    )
    const availableCount = allShifts.filter(s =>
        !myClaimedIds.has(s.id) && s.status !== "COMPLETED"
    ).length

    return (
        <div className="flex flex-col h-full bg-[oklch(0.985_0.001_106.423)]">

            {/* Page header */}
            <div className="bg-white border-b border-[oklch(0.923_0.003_48.717)] shrink-0 px-5 pt-6 pb-4">
                <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.518_0.253_323.949)]">
                    Shifts
                </span>
                <h1 className="text-xl font-light tracking-tight text-[oklch(0.147_0.004_49.25)] mt-0.5">
                    Your schedule
                </h1>
            </div>

            {/* Week nav */}
            <WeekNav
                weekDays={weekDays}
                onPrev={handlePrevWeek}
                onNext={handleNextWeek}
                onToday={handleToday}
                isCurrentWeek={isCurrentWeek}
            />

            {/* Tabs */}
            <TabBar
                active={activeTab}
                onChange={handleTabChange}
                mineCount={myActiveCount}
                availableCount={availableCount}
            />

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto">
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, x: tabDirection * 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: tabDirection * -20 }}
                        transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] }}
                    >
                        {activeTab === "mine" && (
                            <MineTab
                                shifts={myShifts}
                                userId={user?.id ?? ""}
                                loading={loadingMine}
                                weekDays={weekDays}
                                onGoLive={() => window.location.href = "/seller/live"}
                            />
                        )}
                        {activeTab === "available" && (
                            <AvailableTab
                                allShifts={allShifts}
                                myShifts={myShifts}
                                userId={user?.id ?? ""}
                                loading={loadingAll}
                                weekDays={weekDays}
                                onClaim={setSelectedShift}
                            />
                        )}
                        {activeTab === "calendar" && (
                            <CalendarTab
                                allShifts={allShifts}
                                userId={user?.id ?? ""}
                                loading={loadingAll}
                                weekDays={weekDays}
                                onClaim={setSelectedShift}
                                onGoLive={() => window.location.href = "/seller/live"}
                            />
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Claim dialog */}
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