"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { useAuthStore } from "@/features/auth"
import { useItems } from "@/features/items"
import { useShifts } from "@/features/shifts"
import { formatBusinessDate, getWeekDays, getWeekStart, manilaBusinessDate } from "@/lib/utils/timezone"
import { Spinner } from "@/components/ui/spinner"
import { staggerContainer, fadeUp } from "@/lib/motion"
import {
    RadioIcon,
    ArrowRightIcon,
    SunIcon,
    SunMediumIcon,
    MoonIcon,
    CheckCircleIcon,
    ClockIcon,
    XCircleIcon,
    RefreshCwIcon,
    CircleDotIcon,
} from "lucide-react"

// ── constants ────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
    PENDING: { label: "Pending", color: "text-[oklch(0.553_0.013_58.071)]", bg: "bg-[oklch(0.985_0.001_106.423)]", icon: CircleDotIcon },
    COMPLETED: { label: "Completed", color: "text-blue-600", bg: "bg-blue-50", icon: ClockIcon },
    SOLD_CONFIRMED: { label: "Confirmed", color: "text-emerald-600", bg: "bg-emerald-50", icon: CheckCircleIcon },
    JOYJOY: { label: "JoyJoy", color: "text-amber-600", bg: "bg-amber-50", icon: XCircleIcon },
    RETURNED_TO_SELLER: { label: "Returned", color: "text-red-500", bg: "bg-red-50", icon: RefreshCwIcon },
}

const SHIFT_ICONS: Record<string, React.ElementType> = {
    MORNING: SunIcon,
    AFTERNOON: SunMediumIcon,
    EVENING: MoonIcon,
}

// ── sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <p className="mb-3 text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.553_0.013_58.071)]">
            {children}
        </p>
    )
}

function StatGrid({
    total,
    counts,
    loading,
}: {
    total: number
    counts: Record<string, number>
    loading?: boolean
}) {
    return (
        <div className="grid grid-cols-2 gap-px bg-[oklch(0.923_0.003_48.717)] sm:grid-cols-3">
            {/* Total — spans full width */}
            <div className="col-span-2 sm:col-span-3 flex items-center justify-between bg-white px-5 py-4">
                <div>
                    <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[oklch(0.553_0.013_58.071)]">
                        Total items
                    </p>
                    {loading ? (
                        <Spinner size="sm" className="mt-2" />
                    ) : (
                        <p className="mt-1 text-3xl font-light tracking-tight text-[oklch(0.147_0.004_49.25)]">
                            {total}
                        </p>
                    )}
                </div>
                {!loading && total > 0 && (
                    <div className="flex gap-1 flex-wrap justify-end max-w-[60%]">
                        {Object.entries(STATUS_CONFIG).map(([status, cfg]) => {
                            const count = counts[status] ?? 0
                            if (count === 0) return null
                            return (
                                <span
                                    key={status}
                                    className={`text-[9px] font-semibold px-1.5 py-0.5 ${cfg.bg} ${cfg.color}`}
                                >
                                    {cfg.label} · {count}
                                </span>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* Per-status cards */}
            {Object.entries(STATUS_CONFIG).map(([status, cfg]) => {
                const Icon = cfg.icon
                const count = counts[status] ?? 0
                return (
                    <div
                        key={status}
                        className="flex flex-col gap-3 bg-white p-4"
                    >
                        <Icon
                            size={13}
                            className={count > 0 ? cfg.color : "text-[oklch(0.923_0.003_48.717)]"}
                        />
                        <div>
                            <p className={`text-xl font-light tracking-tight ${count > 0 ? cfg.color : "text-[oklch(0.923_0.003_48.717)]"}`}>
                                {loading ? "—" : count}
                            </p>
                            <p className="mt-0.5 text-[10px] font-medium tracking-wide text-[oklch(0.553_0.013_58.071)]">
                                {cfg.label}
                            </p>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

// ── page ─────────────────────────────────────────────────────────────────────

export default function SellerDashboardPage() {
    const user = useAuthStore((s) => s.user)

    const today = new Date()
    const todayDate = formatBusinessDate(today)
    const weekStart = formatBusinessDate(getWeekStart(today))
    const weekDays = getWeekDays(today)
    const todayManilaDate = manilaBusinessDate(today).toISOString().split("T")[0]

    const { data: allItems, isLoading: itemsLoading } = useItems({ sellerId: user?.id })
    const { data: shifts, isLoading: shiftsLoading } = useShifts({ weekStart, sellerId: user?.id })

    // Today's items
    const todayFiltered = allItems?.filter((item) => {
        const itemDate = manilaBusinessDate(new Date(item.createdAt)).toISOString().split("T")[0]
        return itemDate === todayManilaDate
    }) ?? []

    // Week items
    const weekStart7DaysAgo = manilaBusinessDate(weekDays[0]).toISOString()
    const weekFiltered = allItems?.filter((item) =>
        new Date(item.createdAt) >= new Date(weekStart7DaysAgo)
    ) ?? []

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

    // Claims
    const myClaims = shifts?.flatMap((s) =>
        s.claims.filter((c) => c.sellerId === user?.id)
    ) ?? []

    const activeClaimsToday = myClaims.filter((c) => {
        const shift = shifts?.find((s) => s.id === c.shiftId)
        if (!shift) return false
        const shiftDate = manilaBusinessDate(new Date(shift.date)).toISOString().split("T")[0]
        return shiftDate === todayManilaDate && c.status === "ACTIVE"
    })

    const greeting = today.getHours() < 12
        ? "Good morning"
        : today.getHours() < 17
            ? "Good afternoon"
            : "Good evening"

    return (
        <div className="min-h-full px-5 py-8 max-w-2xl mx-auto">
            <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-8"
            >
                {/* ── Header ── */}
                <motion.div variants={fadeUp} className="flex flex-col gap-1">
                    <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.518_0.253_323.949)]">
                        {today.toLocaleDateString("en-PH", {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                        })}
                    </span>
                    <h1 className="text-[clamp(22px,5vw,30px)] font-light tracking-tight text-[oklch(0.147_0.004_49.25)]">
                        {greeting}, {user?.name?.split(" ")[0]}.
                    </h1>
                </motion.div>

                {/* ── Active shift banner ── */}
                {activeClaimsToday.length > 0 && (
                    <motion.div variants={fadeUp}>
                        <Link href="/seller/live">
                            <motion.div
                                whileHover={{ x: 2 }}
                                whileTap={{ scale: 0.99 }}
                                className="flex items-center gap-3 border border-[oklch(0.518_0.253_323.949/0.3)] bg-[oklch(0.518_0.253_323.949/0.05)] px-4 py-3.5 transition-colors hover:bg-[oklch(0.518_0.253_323.949/0.08)]"
                            >
                                <div className="relative flex size-7 shrink-0 items-center justify-center">
                                    <motion.span
                                        animate={{ scale: [1, 1.6, 1], opacity: [0.5, 0, 0.5] }}
                                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                        className="absolute size-7 bg-[oklch(0.518_0.253_323.949/0.2)]"
                                    />
                                    <RadioIcon size={14} className="relative text-[oklch(0.518_0.253_323.949)]" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs font-semibold text-[oklch(0.518_0.253_323.949)]">
                                        {activeClaimsToday.length} active shift{activeClaimsToday.length !== 1 ? "s" : ""} right now
                                    </p>
                                    <p className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                        Tap to open Live
                                    </p>
                                </div>
                                <ArrowRightIcon size={13} className="text-[oklch(0.518_0.253_323.949/0.6)]" />
                            </motion.div>
                        </Link>
                    </motion.div>
                )}

                {/* ── Today stats ── */}
                <motion.div variants={fadeUp}>
                    <SectionLabel>Today</SectionLabel>
                    <StatGrid
                        total={todayFiltered.length}
                        counts={todayCounts}
                        loading={itemsLoading}
                    />
                </motion.div>

                {/* ── Week stats ── */}
                <motion.div variants={fadeUp}>
                    <SectionLabel>This week</SectionLabel>
                    <StatGrid
                        total={weekFiltered.length}
                        counts={weekCounts}
                        loading={itemsLoading}
                    />
                </motion.div>

                {/* ── Shifts this week ── */}
                <motion.div variants={fadeUp}>
                    <div className="flex items-center justify-between mb-3">
                        <SectionLabel>Your shifts this week</SectionLabel>
                        <Link
                            href="/seller/shifts"
                            className="flex items-center gap-1 text-[10px] font-medium tracking-wide text-[oklch(0.518_0.253_323.949)] hover:underline underline-offset-2 -mt-3"
                        >
                            All shifts <ArrowRightIcon size={10} />
                        </Link>
                    </div>

                    {shiftsLoading ? (
                        <div className="flex items-center justify-center py-10">
                            <Spinner size="sm" />
                        </div>
                    ) : myClaims.length === 0 ? (
                        <div className="border border-dashed border-[oklch(0.923_0.003_48.717)] px-6 py-10 text-center">
                            <p className="text-xs font-light text-[oklch(0.553_0.013_58.071)]">
                                No shifts claimed this week.
                            </p>
                            <Link
                                href="/seller/shifts"
                                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[oklch(0.518_0.253_323.949)] hover:underline underline-offset-2"
                            >
                                Claim one <ArrowRightIcon size={10} />
                            </Link>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-px bg-[oklch(0.923_0.003_48.717)]">
                            {myClaims.map((claim, i) => {
                                const shift = shifts?.find((s) => s.id === claim.shiftId)
                                if (!shift) return null

                                const ShiftIcon = SHIFT_ICONS[shift.shiftType] ?? SunIcon
                                const isActive = claim.status === "ACTIVE"
                                const isToday = manilaBusinessDate(new Date(shift.date))
                                    .toISOString().split("T")[0] === todayManilaDate

                                return (
                                    <motion.div
                                        key={claim.id}
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.04 }}
                                        className="flex items-center gap-3 bg-white px-4 py-3.5"
                                    >
                                        {/* Shift type icon */}
                                        <div className={`flex size-8 shrink-0 items-center justify-center ${isActive ? "bg-[oklch(0.518_0.253_323.949/0.08)]" : "bg-[oklch(0.985_0.001_106.423)]"}`}>
                                            <ShiftIcon
                                                size={13}
                                                className={isActive
                                                    ? "text-[oklch(0.518_0.253_323.949)]"
                                                    : "text-[oklch(0.923_0.003_48.717)]"
                                                }
                                            />
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <p className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                                    {shift.shiftType.charAt(0) + shift.shiftType.slice(1).toLowerCase()}
                                                </p>
                                                {claim.isBackup && (
                                                    <span className="text-[9px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5">
                                                        Backup
                                                    </span>
                                                )}
                                                {isToday && (
                                                    <span className="text-[9px] font-medium text-[oklch(0.518_0.253_323.949)] bg-[oklch(0.518_0.253_323.949/0.08)] px-1.5 py-0.5">
                                                        Today
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                                {new Date(shift.date).toLocaleDateString("en-PH", {
                                                    weekday: "short",
                                                    month: "short",
                                                    day: "numeric",
                                                })}
                                            </p>
                                        </div>

                                        {/* Status badge */}
                                        <span className={`text-[9px] font-semibold tracking-widest uppercase px-2 py-1 ${isActive
                                            ? "text-[oklch(0.518_0.253_323.949)] bg-[oklch(0.518_0.253_323.949/0.08)]"
                                            : "text-[oklch(0.553_0.013_58.071)] bg-[oklch(0.985_0.001_106.423)]"
                                            }`}>
                                            {claim.status === "ACTIVE" ? "Active" : "Done"}
                                        </span>
                                    </motion.div>
                                )
                            })}
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </div>
    )
}