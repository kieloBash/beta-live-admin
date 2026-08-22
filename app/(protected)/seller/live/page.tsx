"use client"

import { Spinner } from "@/components/ui/spinner"
import { useAuthStore } from "@/features/auth"
import { BundleEntryForm } from "@/features/items/components/bundle-entry-form"
import { ItemEntryForm } from "@/features/items/components/item-entry-form"
import { useSales } from "@/features/sales"
import { SaleCard } from "@/features/sales/components/sale-card"
import type { ShiftClaimRow, ShiftRow } from "@/features/shifts"
import { useShifts } from "@/features/shifts"
import { cn } from "@/lib/utils"
import { formatBusinessDate, getWeekStart } from "@/lib/utils/timezone"
import { isToday } from 'date-fns'
import { AnimatePresence, motion } from "framer-motion"
import {
    CalendarIcon,
    CheckIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    GiftIcon,
    MoonIcon,
    PackageIcon,
    PlusIcon,
    RadioIcon,
    ReceiptIcon,
    SunIcon,
    SunMediumIcon,
    TagIcon,
    XIcon,
} from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"

// ── types ─────────────────────────────────────────────────────────────────────

type EntryMode = "item" | "bundle"
type ClaimWithShift = ShiftClaimRow & { shift: ShiftRow }

// ── constants ─────────────────────────────────────────────────────────────────

const SHIFT_ICONS: Record<string, React.ElementType> = {
    MORNING: SunIcon,
    AFTERNOON: SunMediumIcon,
    EVENING: MoonIcon,
}

// ── week helpers ──────────────────────────────────────────────────────────────

function offsetWeek(weekStartStr: string, delta: number): string {
    const d = new Date(weekStartStr + "T00:00:00")
    d.setDate(d.getDate() + delta * 7)
    return d.toISOString().split("T")[0]
}

function weekLabel(weekStartStr: string): string {
    const start = new Date(weekStartStr + "T00:00:00")
    const end = new Date(weekStartStr + "T00:00:00")
    end.setDate(end.getDate() + 6)
    const sameMonth = start.getMonth() === end.getMonth()
    const startStr = start.toLocaleDateString("en-PH", { month: "short", day: "numeric" })
    const endStr = end.toLocaleDateString("en-PH", {
        month: sameMonth ? undefined : "short",
        day: "numeric",
    })
    return `${startStr} – ${endStr}`
}

function isCurrentWeek(weekStartStr: string): boolean {
    const now = new Date()
    const todayStart = getWeekStart(now)
    const todayStartStr = formatBusinessDate(todayStart)
    return weekStartStr === todayStartStr
}

// ── shift pill ────────────────────────────────────────────────────────────────

function ShiftPill({
    claim,
    active,
    itemCount,
    onClick,
}: {
    claim: ClaimWithShift
    active: boolean
    itemCount: number
    onClick: () => void
}) {
    const Icon = SHIFT_ICONS[claim.shift.shiftType] ?? SunIcon
    const shiftDate = new Date(claim.shift.date)
    const dayLabel = shiftDate.toLocaleDateString("en-PH", { weekday: "short" })
    const dateLabel = shiftDate.toLocaleDateString("en-PH", { month: "short", day: "numeric" })

    const isCurrentDayShift = isToday(shiftDate);

    return (
        <motion.button
            type="button"
            onClick={onClick}
            whileTap={{ scale: 0.94 }}
            className={cn(
                "relative flex shrink-0 flex-col gap-1.5 px-3.5 py-3 min-h-[72px] min-w-[110px] text-left transition-all duration-200",
                active
                    ? "bg-[oklch(0.518_0.253_323.949)] shadow-md shadow-[oklch(0.518_0.253_323.949/0.3)]"
                    : "bg-white border border-[oklch(0.923_0.003_48.717)] hover:border-[oklch(0.518_0.253_323.949/0.5)]",
                isCurrentDayShift && !active && "bg-white border border-[oklch(0.518_0.253_323.949/0.5)] hover:border-[oklch(0.518_0.253_323.949/0.5)]",
            )}
        >
            {/* Shift type */}
            <div className="flex items-center gap-1.5">
                <Icon
                    size={11}
                    className={active ? "text-white/70" : "text-[oklch(0.923_0.003_48.717)]"}
                />
                <span className={cn(
                    "text-[10px] font-semibold tracking-widest uppercase",
                    active ? "text-white/90" : "text-[oklch(0.518_0.253_323.949)]"
                )}>
                    {claim.shift.shiftType.slice(0, 3)}
                </span>
                {claim.isBackup && (
                    <span className={cn(
                        "text-[8px] font-bold tracking-widest uppercase px-1 py-px",
                        active ? "bg-white/20 text-white" : "bg-amber-50 text-amber-600"
                    )}>
                        BKP
                    </span>
                )}
            </div>

            {/* Day + date */}
            <div className="flex flex-col">
                <span className={cn(
                    "text-sm font-light leading-tight",
                    active ? "text-white" : "text-[oklch(0.147_0.004_49.25)]"
                )}>
                    {dayLabel}
                </span>
                <span className={cn(
                    "text-[10px]",
                    active ? "text-white/60" : "text-[oklch(0.553_0.013_58.071)]"
                )}>
                    {dateLabel}
                </span>
            </div>

            {/* Item count badge */}
            <AnimatePresence>
                {itemCount > 0 && (
                    <motion.span
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className={cn(
                            "absolute top-2 right-2 flex size-4 items-center justify-center text-[9px] font-bold",
                            active
                                ? "bg-white/25 text-white"
                                : "bg-[oklch(0.518_0.253_323.949/0.12)] text-[oklch(0.518_0.253_323.949)]"
                        )}
                    >
                        {itemCount}
                    </motion.span>
                )}
            </AnimatePresence>
        </motion.button>
    )
}

// ── week shift selector ───────────────────────────────────────────────────────

function WeekShiftSelector({
    weekStart,
    onWeekChange,
    claims,
    selectedClaimId,
    claimItemCounts,
    onClaimSelect,
    loading,
}: {
    weekStart: string
    onWeekChange: (w: string) => void
    claims: ClaimWithShift[]
    selectedClaimId: string | undefined
    claimItemCounts: Record<string, number>
    onClaimSelect: (c: ClaimWithShift) => void
    loading: boolean
}) {
    const isCurrent = isCurrentWeek(weekStart)
    // Prevent going beyond 4 weeks back or 1 week forward
    const currentWeekStr = formatBusinessDate(getWeekStart(new Date()))
    const currentWeekDate = new Date(currentWeekStr + "T00:00:00")
    const selectedWeekDate = new Date(weekStart + "T00:00:00")
    const weekDiff = Math.round(
        (selectedWeekDate.getTime() - currentWeekDate.getTime()) / (7 * 24 * 60 * 60 * 1000)
    )
    const canGoNext = weekDiff < 1
    const canGoPrev = weekDiff > -4

    return (
        <div className="bg-white border-b border-[oklch(0.923_0.003_48.717)] shrink-0">
            {/* Week navigation header */}
            <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
                <div className="flex items-center gap-2">
                    <CalendarIcon size={11} className="text-[oklch(0.553_0.013_58.071)]" />
                    <div className="flex flex-col">
                        <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.553_0.013_58.071)]">
                            {isCurrent ? "This week" : weekDiff === -1 ? "Last week" : weekDiff === 1 ? "Next week" : weekLabel(weekStart)}
                        </span>
                        {!isCurrent && (
                            <span className="text-[9px] text-[oklch(0.923_0.003_48.717)]">
                                {weekLabel(weekStart)}
                            </span>
                        )}
                    </div>
                </div>

                {/* Prev / current / next controls */}
                <div className="flex items-center gap-1">
                    <motion.button
                        type="button"
                        onClick={() => onWeekChange(offsetWeek(weekStart, -1))}
                        disabled={!canGoPrev}
                        whileTap={canGoPrev ? { scale: 0.9 } : {}}
                        className={cn(
                            "flex size-7 items-center justify-center border transition-colors",
                            canGoPrev
                                ? "border-[oklch(0.923_0.003_48.717)] text-[oklch(0.553_0.013_58.071)] hover:border-[oklch(0.518_0.253_323.949/0.4)] hover:text-[oklch(0.518_0.253_323.949)]"
                                : "border-[oklch(0.923_0.003_48.717/0.4)] text-[oklch(0.923_0.003_48.717)] cursor-not-allowed"
                        )}
                        aria-label="Previous week"
                    >
                        <ChevronLeftIcon size={13} />
                    </motion.button>

                    {/* Back to current week */}
                    <AnimatePresence>
                        {!isCurrent && (
                            <motion.button
                                type="button"
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: "auto" }}
                                exit={{ opacity: 0, width: 0 }}
                                transition={{ duration: 0.18 }}
                                onClick={() => onWeekChange(currentWeekStr)}
                                className="overflow-hidden flex items-center gap-1 px-2 h-7 text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)] border border-[oklch(0.518_0.253_323.949/0.3)] bg-[oklch(0.518_0.253_323.949/0.04)] hover:bg-[oklch(0.518_0.253_323.949/0.08)] transition-colors whitespace-nowrap"
                            >
                                Now
                            </motion.button>
                        )}
                    </AnimatePresence>

                    <motion.button
                        type="button"
                        onClick={() => onWeekChange(offsetWeek(weekStart, 1))}
                        disabled={!canGoNext}
                        whileTap={canGoNext ? { scale: 0.9 } : {}}
                        className={cn(
                            "flex size-7 items-center justify-center border transition-colors",
                            canGoNext
                                ? "border-[oklch(0.923_0.003_48.717)] text-[oklch(0.553_0.013_58.071)] hover:border-[oklch(0.518_0.253_323.949/0.4)] hover:text-[oklch(0.518_0.253_323.949)]"
                                : "border-[oklch(0.923_0.003_48.717/0.4)] text-[oklch(0.923_0.003_48.717)] cursor-not-allowed"
                        )}
                        aria-label="Next week"
                    >
                        <ChevronRightIcon size={13} />
                    </motion.button>
                </div>
            </div>

            {/* Claims row */}
            <div className="relative">
                {loading ? (
                    <div className="flex items-center gap-2.5 px-5 pb-4 pt-1">
                        <Spinner size="xs" />
                        <span className="text-xs text-[oklch(0.553_0.013_58.071)]">
                            Loading shifts…
                        </span>
                    </div>
                ) : claims.length === 0 ? (
                    <motion.div
                        key={weekStart}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="px-5 pb-4 pt-1"
                    >
                        <p className="text-xs font-light text-[oklch(0.553_0.013_58.071)]">
                            No active shifts{isCurrent ? " this week" : " for this week"}.{" "}
                            {isCurrent && (
                                <a
                                    href="/seller/shifts"
                                    className="text-[oklch(0.518_0.253_323.949)] underline underline-offset-2 font-medium"
                                >
                                    Go to Shifts →
                                </a>
                            )}
                        </p>
                    </motion.div>
                ) : (
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={weekStart}
                            initial={{ opacity: 0, x: 12 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -12 }}
                            transition={{ duration: 0.18 }}
                            className="flex gap-2 overflow-x-auto px-4 pb-4 pt-1 scrollbar-none"
                        >
                            {claims.map((claim, i) => (
                                <motion.div
                                    key={claim.id}
                                    initial={{ opacity: 0, y: -4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <ShiftPill
                                        claim={claim}
                                        active={selectedClaimId === claim.id}
                                        itemCount={claimItemCounts[claim.id] ?? 0}
                                        onClick={() => onClaimSelect(claim)}
                                    />
                                </motion.div>
                            ))}
                        </motion.div>
                    </AnimatePresence>
                )}
            </div>
        </div>
    )
}

// ── mode toggle ───────────────────────────────────────────────────────────────

function ModeToggle({
    mode,
    onChange,
}: {
    mode: EntryMode
    onChange: (m: EntryMode) => void
}) {
    return (
        <div className="relative flex bg-[oklch(0.985_0.001_106.423)] p-0.5">
            {(["item", "bundle"] as EntryMode[]).map((m) => (
                <button
                    key={m}
                    type="button"
                    onClick={() => onChange(m)}
                    className={cn(
                        "relative flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-semibold tracking-widest uppercase transition-colors duration-150 z-10",
                        mode === m
                            ? "text-[oklch(0.147_0.004_49.25)]"
                            : "text-[oklch(0.553_0.013_58.071)]"
                    )}
                >
                    {mode === m && (
                        <motion.span
                            layoutId="live-mode-indicator"
                            className="absolute inset-0 bg-white shadow-sm"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
                        />
                    )}
                    {m === "item"
                        ? <PackageIcon size={12} className="relative" />
                        : <TagIcon size={12} className="relative" />
                    }
                    <span className="relative">
                        {m === "item" ? "Single" : "Bundle"}
                    </span>
                </button>
            ))}
        </div>
    )
}

// ── success flash ─────────────────────────────────────────────────────────────

function SuccessFlash({ show }: { show: boolean }) {
    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 border-b border-emerald-100 shrink-0"
                >
                    <div className="flex size-4 items-center justify-center bg-emerald-500">
                        <CheckIcon size={9} className="text-white" />
                    </div>
                    <span className="text-xs font-medium text-emerald-700">
                        Item added successfully
                    </span>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

// ── entry sheet ───────────────────────────────────────────────────────────────

function EntrySheet({
    open,
    onClose,
    shiftClaimId,
    onItemAdded,
}: {
    open: boolean
    onClose: () => void
    shiftClaimId: string
    onItemAdded: () => void
}) {
    const [mode, setMode] = useState<EntryMode>("item")
    const [showSuccess, setShowSuccess] = useState(false)

    function handleSuccess() {
        setShowSuccess(true)
        onItemAdded()
        setTimeout(() => {
            setShowSuccess(false)
            onClose()
        }, 900)
    }

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={onClose}
                        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
                    />

                    {/* Sheet */}
                    <motion.div
                        key="sheet"
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 30, stiffness: 320 }}
                        className="fixed bottom-0 inset-x-0 z-50 flex flex-col bg-white border-t border-[oklch(0.923_0.003_48.717)]"
                        style={{
                            maxHeight: "82vh",
                            paddingBottom: "calc(72px + env(safe-area-inset-bottom))",
                        }}
                    >
                        {/* Drag handle */}
                        <div className="flex justify-center pt-2.5 pb-1 shrink-0">
                            <div className="w-9 h-1 bg-[oklch(0.923_0.003_48.717)]" />
                        </div>

                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-2.5 shrink-0">
                            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.553_0.013_58.071)]">
                                Add to shift
                            </p>
                            <button
                                onClick={onClose}
                                className="flex size-7 items-center justify-center text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.147_0.004_49.25)] transition-colors"
                            >
                                <XIcon size={14} />
                            </button>
                        </div>

                        {/* Success flash */}
                        <SuccessFlash show={showSuccess} />

                        {/* Mode toggle */}
                        <div className="px-5 pb-3 shrink-0">
                            <ModeToggle mode={mode} onChange={setMode} />
                        </div>

                        {/* Scrollable form */}
                        <div className="flex-1 overflow-y-auto px-5 pb-4">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={mode}
                                    initial={{ opacity: 0, x: mode === "item" ? -12 : 12 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    {mode === "item"
                                        ? <ItemEntryForm shiftClaimId={shiftClaimId} onSuccess={handleSuccess} />
                                        : <BundleEntryForm shiftClaimId={shiftClaimId} onSuccess={handleSuccess} />
                                    }
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

// ── stats bar ─────────────────────────────────────────────────────────────────

function StatsBar({
    salesCount,
    itemCount,
    freebieCount,
}: {
    salesCount: number
    itemCount: number
    freebieCount: number
}) {
    const stats = [
        { icon: ReceiptIcon, value: salesCount, label: "sales" },
        { icon: PackageIcon, value: itemCount, label: "items" },
        { icon: GiftIcon, value: freebieCount, label: "freebies" },
    ]

    return (
        <div className="flex items-stretch divide-x divide-[oklch(0.923_0.003_48.717)] border-b border-[oklch(0.923_0.003_48.717)] bg-white shrink-0">
            {stats.map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex flex-1 items-center gap-2 px-4 py-2.5">
                    <Icon size={11} className="text-[oklch(0.923_0.003_48.717)] shrink-0" />
                    <span className="text-sm font-light text-[oklch(0.147_0.004_49.25)]">
                        {value}
                    </span>
                    <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                        {label}
                    </span>
                </div>
            ))}
        </div>
    )
}

// ── fab ───────────────────────────────────────────────────────────────────────

function Fab({
    open,
    disabled,
    onClick,
}: {
    open: boolean
    disabled: boolean
    onClick: () => void
}) {
    return (
        <motion.button
            type="button"
            onClick={onClick}
            disabled={disabled}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 18, stiffness: 280, delay: 0.25 }}
            whileHover={disabled ? {} : { scale: 1.04 }}
            whileTap={disabled ? {} : { scale: 0.93 }}
            className={cn(
                "fixed z-50 flex items-center gap-2 px-5 py-3.5 right-5",
                "text-xs font-semibold tracking-widest uppercase text-white",
                "shadow-lg transition-all duration-200",
                open
                    ? "bg-[oklch(0.147_0.004_49.25)] shadow-black/20"
                    : "bg-gradient-to-r from-[oklch(0.518_0.253_323.949)] to-[oklch(0.592_0.249_0.584)] shadow-[oklch(0.518_0.253_323.949/0.35)]",
                disabled && "opacity-40 cursor-not-allowed"
            )}
            style={{ bottom: "calc(72px + env(safe-area-inset-bottom) + 16px)" }}
        >
            <motion.div
                animate={{ rotate: open ? 45 : 0 }}
                transition={{ type: "spring", damping: 18, stiffness: 280 }}
            >
                <PlusIcon size={15} />
            </motion.div>
            <AnimatePresence mode="wait">
                <motion.span
                    key={open ? "close" : "add"}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.1 }}
                >
                    {open ? "Close" : "Add Item"}
                </motion.span>
            </AnimatePresence>
        </motion.button>
    )
}

// ── page ──────────────────────────────────────────────────────────────────────

export default function SellerLivePage() {
    const user = useAuthStore((s) => s.user)
    const [weekStart, setWeekStart] = useState(() =>
        formatBusinessDate(getWeekStart(new Date()))
    )
    const [selectedClaim, setSelectedClaim] = useState<ClaimWithShift | null>(null)
    const [sheetOpen, setSheetOpen] = useState(false)
    const listRef = useRef<HTMLDivElement>(null)
    const prevSaleCount = useRef(0)

    const { data: shifts, isLoading: loadingShifts } = useShifts({ weekStart })

    const myClaims: ClaimWithShift[] = shifts?.flatMap((shift) =>
        shift.claims
            .filter((c) => c.sellerId === user?.id && c.status === "ACTIVE")
            .map((c) => ({ ...c, shift }))
    ) ?? []

    // Auto-select single active claim
    useEffect(() => {
        if (myClaims.length === 1 && !selectedClaim) {
            setSelectedClaim(myClaims[0])
        }
    }, [myClaims.length])

    const { data: sales, isLoading: loadingSales } = useSales({
        shiftClaimId: selectedClaim?.id,
    })

    // Scroll to top when a new sale appears
    useEffect(() => {
        if (!sales) return
        if (sales.length > prevSaleCount.current && prevSaleCount.current > 0) {
            listRef.current?.scrollTo({ top: 0, behavior: "smooth" })
        }
        prevSaleCount.current = sales.length
    }, [sales?.length])

    const handleClaimSelect = useCallback((claim: ClaimWithShift) => {
        if (selectedClaim?.id !== claim.id) {
            setSheetOpen(false)
            setSelectedClaim(claim)
            prevSaleCount.current = 0
        }
    }, [selectedClaim?.id])

    const handleWeekChange = useCallback((newWeekStart: string) => {
        setWeekStart(newWeekStart)
        setSelectedClaim(null)
        setSheetOpen(false)
        prevSaleCount.current = 0
    }, [])

    const handleItemAdded = useCallback(() => {
        setTimeout(() => {
            listRef.current?.scrollTo({ top: 0, behavior: "smooth" })
        }, 500)
    }, [])

    // Derive running stats
    const totalItems = sales?.reduce((sum, s) => sum + s.saleItems.length, 0) ?? 0
    const totalFreebies = sales?.reduce((sum, s) => sum + s.freebieCount, 0) ?? 0

    // Item counts per claim for pills
    const claimItemCounts: Record<string, number> = {}
    if (sales) {
        for (const sale of sales) {
            const id = sale.shiftClaimId
            claimItemCounts[id] = (claimItemCounts[id] ?? 0) + sale.saleItems.length
        }
    }

    return (
        <div className="flex flex-col h-full bg-[oklch(0.985_0.001_106.423)]">

            {/* ── Week shift selector ── */}
            <WeekShiftSelector
                weekStart={weekStart}
                onWeekChange={handleWeekChange}
                claims={myClaims}
                selectedClaimId={selectedClaim?.id}
                claimItemCounts={claimItemCounts}
                onClaimSelect={handleClaimSelect}
                loading={loadingShifts}
            />

            {/* ── Stats bar — only when there are sales ── */}
            <AnimatePresence>
                {selectedClaim && sales && sales.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <StatsBar
                            salesCount={sales.length}
                            itemCount={totalItems}
                            freebieCount={totalFreebies}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Transactions list ── */}
            <div
                ref={listRef}
                className="flex-1 overflow-y-auto px-4 py-4"
                style={{ paddingBottom: "calc(130px + env(safe-area-inset-bottom))" }}
            >
                {/* Shift label */}
                {selectedClaim && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-2 mb-4"
                    >
                        <RadioIcon size={10} className="text-[oklch(0.518_0.253_323.949)]" />
                        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.553_0.013_58.071)]">
                            {selectedClaim.shift.shiftType.charAt(0) +
                                selectedClaim.shift.shiftType.slice(1).toLowerCase()}
                            {" · "}
                            {new Date(selectedClaim.shift.date).toLocaleDateString("en-PH", {
                                weekday: "short", month: "short", day: "numeric",
                            })}
                        </p>
                        {sales && sales.length > 0 && (
                            <span className="ml-auto text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                {sales.length} transaction{sales.length !== 1 ? "s" : ""}
                            </span>
                        )}
                    </motion.div>
                )}

                {/* No shift selected state */}
                {!selectedClaim && !loadingShifts && (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center py-24 text-center gap-3"
                    >
                        <div className="flex size-12 items-center justify-center bg-[oklch(0.923_0.003_48.717/0.3)]">
                            <RadioIcon size={22} className="text-[oklch(0.923_0.003_48.717)]" />
                        </div>
                        <p className="text-xs font-light text-[oklch(0.553_0.013_58.071)]">
                            Select a shift above to begin.
                        </p>
                    </motion.div>
                )}

                {/* Loading sales */}
                {selectedClaim && loadingSales && (
                    <div className="flex items-center justify-center py-24">
                        <Spinner size="md" />
                    </div>
                )}

                {/* Empty transactions */}
                {selectedClaim && !loadingSales && sales?.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center py-24 text-center gap-3"
                    >
                        <div className="flex size-12 items-center justify-center bg-[oklch(0.518_0.253_323.949/0.06)]">
                            <PackageIcon size={22} className="text-[oklch(0.518_0.253_323.949/0.35)]" />
                        </div>
                        <div className="flex flex-col gap-1">
                            <p className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                No transactions yet
                            </p>
                            <p className="text-[11px] font-light text-[oklch(0.553_0.013_58.071)]">
                                Tap{" "}
                                <span className="font-semibold text-[oklch(0.518_0.253_323.949)]">
                                    + Add Item
                                </span>
                                {" "}to get started.
                            </p>
                        </div>
                    </motion.div>
                )}

                {/* Sale cards */}
                <AnimatePresence initial={false}>
                    <div className="flex flex-col gap-3">
                        {sales?.map((sale, i) => (
                            <motion.div
                                key={sale.id}
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.97 }}
                                transition={{
                                    duration: 0.25,
                                    delay: i < 6 ? i * 0.035 : 0,
                                }}
                            >
                                <SaleCard sale={sale} showVoid />
                            </motion.div>
                        ))}
                    </div>
                </AnimatePresence>
            </div>

            {/* ── Entry sheet ── */}
            {selectedClaim && (
                <EntrySheet
                    open={sheetOpen}
                    onClose={() => setSheetOpen(false)}
                    shiftClaimId={selectedClaim.id}
                    onItemAdded={handleItemAdded}
                />
            )}

            {/* ── FAB ── */}
            <Fab
                open={sheetOpen}
                disabled={!selectedClaim}
                onClick={() => setSheetOpen((v) => !v)}
            />
        </div>
    )
}