"use client"

import Link from "next/link"
import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { format, addWeeks, subWeeks, isToday } from "date-fns"
import { useBulkCreateShifts, useShifts } from "@/features/shifts"
import type { ShiftRow } from "@/features/shifts"
import { useUsers } from "@/features/users"
import type { UserRow } from "@/features/users"
import { formatBusinessDate, getWeekDays, getWeekStart } from "@/lib/utils/timezone"
import { getSellerColor, sellerChipStyle } from "@/features/shifts/utils/seller-colors"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import axios from "axios"
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    SunIcon,
    SunMediumIcon,
    MoonIcon,
    AlertTriangleIcon,
    CheckIcon,
    CalendarDaysIcon,
    UserIcon,
} from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"

// ── constants ─────────────────────────────────────────────────────────────────

const SHIFT_TYPES = ["MORNING", "AFTERNOON", "EVENING"] as const
type ShiftType = typeof SHIFT_TYPES[number]

const SHIFT_LABELS: Record<ShiftType, string> = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
}

const SHIFT_HOURS: Record<ShiftType, string> = {
    MORNING: "5–10 AM",
    AFTERNOON: "11 AM–5 PM",
    EVENING: "6–12 PM",
}

const SHIFT_ICONS: Record<ShiftType, React.ElementType> = {
    MORNING: SunIcon,
    AFTERNOON: SunMediumIcon,
    EVENING: MoonIcon,
}

// ── types ─────────────────────────────────────────────────────────────────────

type BlockKey = `${string}_${ShiftType}`

type BlockState = {
    checked: boolean
    // Always store the seller ID that will be submitted.
    // Initialized from existing shift on grid build.
    assignedSellerId: string
}

type GridState = Record<BlockKey, BlockState>

// ── helpers ───────────────────────────────────────────────────────────────────

function makeKey(date: string, shiftType: ShiftType): BlockKey {
    return `${date}_${shiftType}`
}

/**
 * Build a fresh grid for a given week, pre-populating assignedSellerId
 * from existing shifts so dropdowns render with the correct name, not the raw ID.
 */
function initGrid(weekDays: Date[], existingShifts: ShiftRow[] = []): GridState {
    const existingMap = new Map<BlockKey, ShiftRow>()
    for (const s of existingShifts) {
        existingMap.set(makeKey(s.date.split("T")[0], s.shiftType as ShiftType), s)
    }

    const g: GridState = {}
    for (const day of weekDays) {
        const date = formatBusinessDate(day)
        for (const type of SHIFT_TYPES) {
            const key = makeKey(date, type)
            const existing = existingMap.get(key)
            g[key] = {
                checked: false,
                // Pre-populate from existing shift so the Select renders the seller name correctly
                assignedSellerId: existing?.assignedSellerId ?? "",
            }
        }
    }
    return g
}

function getErrorMessage(error: unknown): string | null {
    if (!error) return null
    if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
    if (error instanceof Error) return error.message
    return "Something went wrong"
}

// ── seller select item ─────────────────────────────────────────────────────────

function SellerSelectItem({ seller }: { seller: UserRow }) {
    return (
        <span className="flex items-center gap-2">
            <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: getSellerColor(seller.id).border }}
            />
            {seller.name}
        </span>
    )
}

// ── current week warning ──────────────────────────────────────────────────────

function CurrentWeekBanner() {
    return (
        <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3 border border-amber-200 bg-amber-50 px-4 py-3"
        >
            <AlertTriangleIcon size={14} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
                <p className="text-xs font-semibold text-amber-800">
                    You're editing the current week's shifts
                </p>
                <p className="text-[11px] font-light text-amber-700 mt-0.5">
                    Changes will affect shifts that may already be active or claimed by sellers.
                </p>
            </div>
        </motion.div>
    )
}

// ── confirm dialog ─────────────────────────────────────────────────────────────

function ConfirmDialog({
    open,
    onClose,
    onConfirm,
    isPending,
    newCount,
    updateCount,
    isCurrentWeek,
}: {
    open: boolean
    onClose: () => void
    onConfirm: () => void
    isPending: boolean
    newCount: number
    updateCount: number
    isCurrentWeek: boolean
}) {
    return (
        <Dialog open={open} onOpenChange={o => !o && onClose()}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>Confirm shift changes</DialogTitle>
                    <DialogDescription>Review what will be created or updated.</DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-2 py-1">
                    {newCount > 0 && (
                        <div className="flex items-center gap-2 text-xs text-[oklch(0.147_0.004_49.25)]">
                            <CheckIcon size={12} className="text-emerald-600" />
                            Creating {newCount} new shift block{newCount !== 1 ? "s" : ""}
                        </div>
                    )}
                    {updateCount > 0 && (
                        <div className="flex items-center gap-2 text-xs text-[oklch(0.147_0.004_49.25)]">
                            <CheckIcon size={12} className="text-blue-500" />
                            Updating {updateCount} existing shift{updateCount !== 1 ? "s" : ""}
                        </div>
                    )}
                    {isCurrentWeek && (
                        <div className="flex items-start gap-2 mt-1 px-3 py-2 bg-amber-50 border border-amber-200">
                            <AlertTriangleIcon size={11} className="text-amber-600 mt-0.5 shrink-0" />
                            <p className="text-[11px] text-amber-700">
                                This affects the current week — active shifts may already have claims.
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex gap-2 pt-1">
                    <Button onClick={onConfirm} disabled={isPending} className="flex-1">
                        {isPending ? "Saving…" : "Confirm"}
                    </Button>
                    <Button variant="outline" onClick={onClose} disabled={isPending} className="flex-1">
                        Cancel
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

// ── grid cell ──────────────────────────────────────────────────────────────────

function GridCell({
    blockKey,
    block,
    existing,
    sellers,
    today,
    onToggle,
    onSellerChange,
}: {
    blockKey: BlockKey
    block: BlockState
    existing: ShiftRow | null
    sellers: UserRow[]
    today: boolean
    onToggle: (key: BlockKey) => void
    onSellerChange: (key: BlockKey, sellerId: string) => void
}) {
    const isChecked = block.checked
    // The seller to display — from the block state (which is pre-populated from existing)
    const displaySellerId = block.assignedSellerId
    const displaySeller = sellers.find(s => s.id === displaySellerId)
    // Show select when: cell is checked (new), OR shift already exists (always visible for reference)
    const showSelect = isChecked || !!existing

    return (
        <td
            className={cn(
                "border border-[oklch(0.923_0.003_48.717)] align-top p-0 min-w-[130px]",
                isChecked
                    ? "bg-[oklch(0.518_0.253_323.949/0.03)]"
                    : today
                        ? "bg-[oklch(0.518_0.253_323.949/0.02)]"
                        : "bg-white"
            )}
        >
            <div className="flex flex-col gap-2 p-2 min-h-[90px]">
                {/* Exists indicator */}
                {existing && (
                    <div className="flex items-center gap-1.5">
                        <span
                            className="size-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: getSellerColor(existing.assignedSellerId ?? "").border || "oklch(0.518 0.253 323.949)" }}
                        />
                        <span className="text-[9px] font-medium text-[oklch(0.518_0.253_323.949)]">
                            exists
                        </span>
                        {existing.assignedSeller && (
                            <span
                                className="text-[9px] font-medium truncate"
                                style={{ color: getSellerColor(existing.assignedSeller.id).border }}
                            >
                                · {existing.assignedSeller.name.split(" ")[0]}
                            </span>
                        )}
                        {!existing.assignedSeller && (
                            <span className="text-[9px] text-[oklch(0.553_0.013_58.071)]">
                                · unassigned
                            </span>
                        )}
                    </div>
                )}

                {/* Checkbox row */}
                <label className="flex items-center gap-2 cursor-pointer group">
                    <div
                        className={cn(
                            "flex size-4 shrink-0 items-center justify-center border transition-all",
                            isChecked
                                ? "bg-[oklch(0.518_0.253_323.949)] border-[oklch(0.518_0.253_323.949)]"
                                : "border-[oklch(0.923_0.003_48.717)] group-hover:border-[oklch(0.518_0.253_323.949/0.5)]"
                        )}
                        onClick={() => onToggle(blockKey)}
                    >
                        {isChecked && <CheckIcon size={10} className="text-white" />}
                    </div>
                    <span className="text-[10px] text-[oklch(0.553_0.013_58.071)] select-none">
                        {existing ? "Update" : "Create"}
                    </span>
                </label>

                {/* Seller select — always visible if exists, shown on check for new */}
                {showSelect && (
                    <div className="flex flex-col gap-1">
                        <Select
                            value={displaySellerId}
                            onValueChange={v => onSellerChange(blockKey, v ?? "")}
                        >
                            <SelectTrigger className="h-7 text-[10px] w-full">
                                {displaySeller ? (
                                    <span className="flex items-center gap-1.5">
                                        <span
                                            className="size-2 rounded-full shrink-0"
                                            style={{ backgroundColor: getSellerColor(displaySeller.id).border }}
                                        />
                                        <span className="truncate">{displaySeller.name}</span>
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1.5 text-[oklch(0.553_0.013_58.071)]">
                                        <UserIcon size={10} />
                                        Unassigned
                                    </span>
                                )}
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">
                                    <span className="flex items-center gap-2 text-[oklch(0.553_0.013_58.071)]">
                                        <UserIcon size={10} />
                                        Unassigned
                                    </span>
                                </SelectItem>
                                {sellers.map(s => (
                                    <SelectItem key={s.id} value={s.id}>
                                        <SellerSelectItem seller={s} />
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Chip preview */}
                        {displaySeller && (
                            <span
                                className="inline-flex items-center gap-1 self-start text-[9px] font-semibold px-1.5 py-0.5 border"
                                style={sellerChipStyle(displaySeller.id)}
                            >
                                <span
                                    className="size-1.5 rounded-full"
                                    style={{ backgroundColor: getSellerColor(displaySeller.id).border }}
                                />
                                {displaySeller.name.split(" ")[0]}
                            </span>
                        )}
                    </div>
                )}
            </div>
        </td>
    )
}

// ── page ──────────────────────────────────────────────────────────────────────

export default function CreateShiftsPage() {
    const router = useRouter()
    const [weekAnchor, setWeekAnchor] = useState(new Date())
    const [showConfirm, setShowConfirm] = useState(false)

    const weekDays = getWeekDays(weekAnchor)
    const weekStart = formatBusinessDate(getWeekStart(weekAnchor))
    const currentWeekStart = formatBusinessDate(getWeekStart(new Date()))
    const isCurrentWeek = weekStart === currentWeekStart

    const { data: users } = useUsers()
    const sellers = useMemo(() => users?.filter(u => u.role === "SELLER" && u.isActive) ?? [], [users])

    // Load existing shifts — used to pre-populate grid and show "exists" state
    const { data: existingShifts = [], isLoading: loadingExisting } = useShifts({ weekStart })

    const existingMap = useMemo(() => {
        const m = new Map<BlockKey, ShiftRow>()
        for (const shift of existingShifts) {
            m.set(makeKey(shift.date.split("T")[0], shift.shiftType as ShiftType), shift)
        }
        return m
    }, [existingShifts])

    // Grid state — re-initialized when week changes or existing shifts load
    const [grid, setGrid] = useState<GridState>(() => initGrid(weekDays, []))

    // Re-init grid when existing shifts load so pre-population is correct
    const [lastInitKey, setLastInitKey] = useState(weekStart)
    if (weekStart !== lastInitKey || (existingShifts.length > 0 && Object.values(grid).every(b => b.assignedSellerId === "" && !b.checked))) {
        // Only re-init if week changed or if we have existing data but grid hasn't been populated yet
    }

    // Proper re-init on week change
    function changeWeek(delta: number) {
        const newAnchor = delta > 0 ? addWeeks(weekAnchor, 1) : subWeeks(weekAnchor, 1)
        setWeekAnchor(newAnchor)
        // Reset grid — will be re-populated when existingShifts loads for the new week
        setGrid(initGrid(getWeekDays(newAnchor), []))
        setLastInitKey(formatBusinessDate(getWeekStart(newAnchor)))
    }

    // When existing shifts arrive for the current week, populate grid seller IDs
    // (only if no blocks are checked yet, to avoid overwriting user changes)
    const hasChecked = Object.values(grid).some(b => b.checked)
    if (!hasChecked && existingShifts.length > 0 && weekStart === lastInitKey) {
        const needsInit = existingShifts.some(shift => {
            const key = makeKey(shift.date.split("T")[0], shift.shiftType as ShiftType)
            return grid[key] && grid[key].assignedSellerId === "" && shift.assignedSellerId
        })
        if (needsInit) {
            // Synchronously update grid — safe since we check needsInit first
            const newGrid = { ...grid }
            for (const shift of existingShifts) {
                const key = makeKey(shift.date.split("T")[0], shift.shiftType as ShiftType)
                if (newGrid[key] && !newGrid[key].checked) {
                    newGrid[key] = { ...newGrid[key], assignedSellerId: shift.assignedSellerId ?? "" }
                }
            }
            // Can't call setGrid in render — schedule it
            Promise.resolve().then(() => setGrid(newGrid))
        }
    }

    const mutation = useBulkCreateShifts()

    function toggleBlock(key: BlockKey) {
        setGrid(prev => ({
            ...prev,
            [key]: { ...prev[key], checked: !prev[key].checked },
        }))
    }

    function setSellerForBlock(key: BlockKey, sellerId: string) {
        setGrid(prev => ({
            ...prev,
            [key]: { ...prev[key], assignedSellerId: sellerId },
        }))
    }

    // Assign all blocks for a shift row (same shiftType, all days)
    function assignRow(shiftType: ShiftType, sellerId: string) {
        setGrid(prev => {
            const next = { ...prev }
            for (const day of weekDays) {
                const key = makeKey(formatBusinessDate(day), shiftType)
                if (next[key]) next[key] = { ...next[key], assignedSellerId: sellerId }
            }
            return next
        })
    }

    // Assign all blocks for a column (same day, all shift types)
    function assignColumn(date: string, sellerId: string) {
        setGrid(prev => {
            const next = { ...prev }
            for (const type of SHIFT_TYPES) {
                const key = makeKey(date, type)
                if (next[key]) next[key] = { ...next[key], assignedSellerId: sellerId }
            }
            return next
        })
    }

    const checkedBlocks = useMemo(() =>
        Object.entries(grid).filter(([, b]) => b.checked),
        [grid]
    )

    const { newCount, updateCount } = useMemo(() => {
        let newCount = 0
        let updateCount = 0
        for (const [key] of checkedBlocks) {
            if (existingMap.has(key as BlockKey)) updateCount++
            else newCount++
        }
        return { newCount, updateCount }
    }, [checkedBlocks, existingMap])

    function handleConfirm() {
        const blocks = checkedBlocks.map(([key, block]) => {
            const [date, shiftType] = key.split("_")
            return {
                date,
                shiftType: shiftType as ShiftType,
                assignedSellerId: block.assignedSellerId || null,
            }
        })
        mutation.mutate(
            { blocks },
            { onSuccess: () => router.push("/admin/shifts") }
        )
    }

    const weekLabel = `${format(weekDays[0], "MMM d")} – ${format(weekDays[6], "MMM d, yyyy")}`

    return (
        <div className="min-h-full px-6 py-8 lg:px-10">
            <div className="max-w-6xl mx-auto">

                {/* Back */}
                <Link
                    href="/admin/shifts"
                    className="inline-flex items-center gap-1 text-[11px] font-medium tracking-wide text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors mb-6"
                >
                    <ChevronLeftIcon size={13} />
                    Back to shifts
                </Link>

                {/* Header */}
                <div className="mb-6">
                    <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.518_0.253_323.949)]">
                        Schedule
                    </span>
                    <h1 className="text-xl font-light tracking-tight text-[oklch(0.147_0.004_49.25)] mt-0.5">
                        Create shift blocks
                    </h1>
                    <p className="text-xs font-light text-[oklch(0.553_0.013_58.071)] mt-1">
                        Check blocks to create or update. Existing shifts show their current assignment.
                    </p>
                </div>

                <div className="flex flex-col gap-6">
                    {/* Week nav */}
                    <div className="flex items-center gap-3">
                        <motion.button type="button" whileTap={{ scale: 0.88 }} onClick={() => changeWeek(-1)}
                            className="flex size-8 items-center justify-center border border-[oklch(0.923_0.003_48.717)] text-[oklch(0.553_0.013_58.071)] hover:border-[oklch(0.518_0.253_323.949/0.4)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors">
                            <ChevronLeftIcon size={14} />
                        </motion.button>
                        <div className="flex items-center gap-2">
                            <CalendarDaysIcon size={13} className="text-[oklch(0.553_0.013_58.071)]" />
                            <span className="text-sm font-light text-[oklch(0.147_0.004_49.25)]">{weekLabel}</span>
                            {isCurrentWeek && (
                                <span className="text-[9px] font-bold tracking-widest uppercase text-[oklch(0.518_0.253_323.949)] bg-[oklch(0.518_0.253_323.949/0.08)] px-1.5 py-px">
                                    Current week
                                </span>
                            )}
                        </div>
                        <motion.button type="button" whileTap={{ scale: 0.88 }} onClick={() => changeWeek(1)}
                            className="flex size-8 items-center justify-center border border-[oklch(0.923_0.003_48.717)] text-[oklch(0.553_0.013_58.071)] hover:border-[oklch(0.518_0.253_323.949/0.4)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors">
                            <ChevronRightIcon size={14} />
                        </motion.button>
                    </div>

                    {/* Current week warning */}
                    {isCurrentWeek && <CurrentWeekBanner />}

                    {/* Error */}
                    {getErrorMessage(mutation.error) && (
                        <div className="border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs text-destructive">
                            {getErrorMessage(mutation.error)}
                        </div>
                    )}

                    {/* Grid */}
                    {loadingExisting ? (
                        <div className="flex items-center justify-center py-16">
                            <Spinner size="md" />
                        </div>
                    ) : (
                        <div className="border border-[oklch(0.923_0.003_48.717)] overflow-hidden">
                            {/* Legend + seller chips */}
                            <div className="flex items-center gap-4 px-4 py-2.5 bg-[oklch(0.985_0.001_106.423)] border-b border-[oklch(0.923_0.003_48.717)] flex-wrap">
                                <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                    ● exists · check to create or update
                                </span>
                                {sellers.length > 0 && (
                                    <div className="ml-auto flex items-center gap-1.5 flex-wrap">
                                        {sellers.map(s => (
                                            <span
                                                key={s.id}
                                                className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 border"
                                                style={sellerChipStyle(s.id)}
                                            >
                                                <span className="size-1.5 rounded-full" style={{ backgroundColor: getSellerColor(s.id).border }} />
                                                {s.name}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse" style={{ minWidth: "720px" }}>
                                    <thead>
                                        <tr>
                                            {/* Shift label col */}
                                            <th className="w-28 border border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)] px-2 py-2 text-left align-top">
                                                <span className="text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.553_0.013_58.071)]">
                                                    Shift
                                                </span>
                                            </th>

                                            {/* Day columns */}
                                            {weekDays.map((day, i) => {
                                                const dateKey = formatBusinessDate(day)
                                                const today = isToday(day)
                                                return (
                                                    <th
                                                        key={i}
                                                        className={cn(
                                                            "border border-[oklch(0.923_0.003_48.717)] px-2 py-2 text-center align-top min-w-[130px]",
                                                            today ? "bg-[oklch(0.518_0.253_323.949/0.06)]" : "bg-[oklch(0.985_0.001_106.423)]"
                                                        )}
                                                    >
                                                        <div className={cn(
                                                            "text-xs font-semibold",
                                                            today ? "text-[oklch(0.518_0.253_323.949)]" : "text-[oklch(0.147_0.004_49.25)]"
                                                        )}>
                                                            {format(day, "EEE")}
                                                        </div>
                                                        <div className={cn(
                                                            "text-[11px] font-light mb-2",
                                                            today ? "text-[oklch(0.518_0.253_323.949)]" : "text-[oklch(0.553_0.013_58.071)]"
                                                        )}>
                                                            {format(day, "MMM d")}
                                                        </div>
                                                        {/* Column-wide seller assign */}
                                                        <Select onValueChange={(v: any) => assignColumn(dateKey, v!)}>
                                                            <SelectTrigger className="h-6 text-[9px] w-full">
                                                                <SelectValue placeholder="Assign all…" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="">Unassigned</SelectItem>
                                                                {sellers.map(s => (
                                                                    <SelectItem key={s.id} value={s.id}>
                                                                        <SellerSelectItem seller={s} />
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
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
                                                    {/* Row label */}
                                                    <td className="border border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)] px-2 py-3 align-top">
                                                        <div className="flex items-center gap-1 mb-1">
                                                            <Icon size={11} className="text-[oklch(0.553_0.013_58.071)]" />
                                                            <span className="text-[10px] font-semibold text-[oklch(0.147_0.004_49.25)]">
                                                                {SHIFT_LABELS[shiftType].slice(0, 3)}
                                                            </span>
                                                        </div>
                                                        <span className="text-[9px] text-[oklch(0.923_0.003_48.717)] block mb-2">
                                                            {SHIFT_HOURS[shiftType]}
                                                        </span>
                                                        {/* Row-wide assign */}
                                                        <Select onValueChange={(v: any) => assignRow(shiftType, v!)}>
                                                            <SelectTrigger className="h-6 text-[9px] w-full">
                                                                <SelectValue placeholder="All →" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="">Unassigned</SelectItem>
                                                                {sellers.map(s => (
                                                                    <SelectItem key={s.id} value={s.id}>
                                                                        <SellerSelectItem seller={s} />
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </td>

                                                    {/* Cells */}
                                                    {weekDays.map((day, i) => {
                                                        const dateKey = formatBusinessDate(day)
                                                        const key = makeKey(dateKey, shiftType)
                                                        const block = grid[key] ?? { checked: false, assignedSellerId: "" }
                                                        const existing = existingMap.get(key) ?? null
                                                        const today = isToday(day)

                                                        return (
                                                            <GridCell
                                                                key={i}
                                                                blockKey={key}
                                                                block={block}
                                                                existing={existing}
                                                                sellers={sellers}
                                                                today={today}
                                                                onToggle={toggleBlock}
                                                                onSellerChange={setSellerForBlock}
                                                            />
                                                        )
                                                    })}
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Footer actions */}
                    <div className="flex items-center gap-4 pb-8 flex-wrap">
                        <Button
                            onClick={() => setShowConfirm(true)}
                            disabled={checkedBlocks.length === 0 || mutation.isPending}
                        >
                            {checkedBlocks.length === 0
                                ? "Select blocks to continue"
                                : `Review ${checkedBlocks.length} change${checkedBlocks.length !== 1 ? "s" : ""} →`
                            }
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => router.push("/admin/shifts")}
                            disabled={mutation.isPending}
                        >
                            Cancel
                        </Button>

                        {/* Live summary */}
                        <AnimatePresence>
                            {checkedBlocks.length > 0 && (
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-[11px] text-[oklch(0.553_0.013_58.071)] ml-auto"
                                >
                                    {newCount > 0 && `${newCount} new`}
                                    {newCount > 0 && updateCount > 0 && " · "}
                                    {updateCount > 0 && `${updateCount} update${updateCount !== 1 ? "s" : ""}`}
                                </motion.p>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Confirm dialog */}
                <ConfirmDialog
                    open={showConfirm}
                    onClose={() => setShowConfirm(false)}
                    onConfirm={handleConfirm}
                    isPending={mutation.isPending}
                    newCount={newCount}
                    updateCount={updateCount}
                    isCurrentWeek={isCurrentWeek}
                />
            </div>
        </div>
    )
}