"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useItems } from "@/features/items"
import { useUsers } from "@/features/users"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useAgingCount } from "@/features/reports/hooks/use-reports"
import { ReconciliationTable } from "@/features/items/components/reconciliation-table"
import { STATUS_CONFIG } from "@/features/items/components/item-status-badge"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/layout/page-header"
import { Spinner } from "@/components/ui/spinner"
import { staggerContainer, fadeUp } from "@/lib/motion"
import { cn } from "@/lib/utils"
import {
    AlertTriangleIcon,
    SearchIcon,
    XIcon,
    ChevronDownIcon,
    UserIcon,
} from "lucide-react"

type ItemStatus =
    | "all"
    | "PENDING"
    | "COMPLETED"
    | "SOLD_CONFIRMED"
    | "JOYJOY"
    | "RETURNED_TO_SELLER"

const STATUS_TABS: { value: ItemStatus; label: string }[] = [
    { value: "all", label: "All" },
    { value: "COMPLETED", label: "For Recon" },
    { value: "SOLD_CONFIRMED", label: "Confirmed" },
    { value: "JOYJOY", label: "JoyJoy" },
    { value: "RETURNED_TO_SELLER", label: "Returned" },
    // { value: "PENDING", label: "Pending" },
]

function StatusTabs({ value, onChange, counts }: {
    value: ItemStatus
    onChange: (v: ItemStatus) => void
    counts: Partial<Record<ItemStatus, number>>
}) {
    return (
        <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map(tab => {
                const active = value === tab.value
                const count = counts[tab.value]
                const cfg = tab.value !== "all" ? STATUS_CONFIG[tab.value as keyof typeof STATUS_CONFIG] : null

                return (
                    <motion.button
                        key={tab.value}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => onChange(tab.value)}
                        className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold tracking-widest uppercase border transition-all duration-150",
                            active
                                ? "bg-[oklch(0.147_0.004_49.25)] text-white border-[oklch(0.147_0.004_49.25)]"
                                : "bg-white text-[oklch(0.553_0.013_58.071)] border-[oklch(0.923_0.003_48.717)] hover:border-[oklch(0.518_0.253_323.949/0.4)] hover:text-[oklch(0.147_0.004_49.25)]"
                        )}
                    >
                        {cfg && !active && (
                            <span className={cn("size-1.5 rounded-full shrink-0", cfg.dot)} />
                        )}
                        {tab.label}
                        {count !== undefined && count > 0 && (
                            <span className={cn(
                                "flex items-center justify-center min-w-[16px] h-4 px-0.5 text-[9px] font-bold",
                                active
                                    ? "bg-white/20 text-white"
                                    : tab.value === "COMPLETED"
                                        ? "bg-blue-100 text-blue-700"
                                        : tab.value === "JOYJOY"
                                            ? "bg-amber-100 text-amber-700"
                                            : tab.value === "RETURNED_TO_SELLER"
                                                ? "bg-red-100 text-red-600"
                                                : "bg-[oklch(0.985_0.001_106.423)] text-[oklch(0.553_0.013_58.071)]"
                            )}>
                                {count}
                            </span>
                        )}
                    </motion.button>
                )
            })}
        </div>
    )
}

function SellerFilterButton({ value, sellers, onChange }: {
    value: string
    sellers: { id: string; name: string }[]
    onChange: (id: string) => void
}) {
    const [open, setOpen] = useState(false)
    const selected = sellers.find(s => s.id === value)

    return (
        <div className="relative">
            <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setOpen(v => !v)}
                className={cn(
                    "flex items-center gap-2 px-3 h-9 text-[10px] font-semibold tracking-widest uppercase border transition-colors",
                    selected
                        ? "border-[oklch(0.518_0.253_323.949/0.5)] bg-[oklch(0.518_0.253_323.949/0.05)] text-[oklch(0.518_0.253_323.949)]"
                        : "border-[oklch(0.923_0.003_48.717)] bg-white text-[oklch(0.553_0.013_58.071)] hover:border-[oklch(0.518_0.253_323.949/0.4)]"
                )}
            >
                <UserIcon size={11} />
                {selected ? selected.name : "All sellers"}
                <ChevronDownIcon size={11} className={cn("transition-transform", open && "rotate-180")} />
            </motion.button>

            <AnimatePresence>
                {open && (
                    <>
                        <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            transition={{ duration: 0.14 }}
                            className="absolute top-full left-0 mt-1 z-20 bg-white border border-[oklch(0.923_0.003_48.717)] shadow-lg min-w-[180px] py-1"
                        >
                            <button
                                type="button"
                                onClick={() => { onChange("all"); setOpen(false) }}
                                className={cn(
                                    "flex items-center gap-2 w-full px-3 py-2 text-xs text-left hover:bg-[oklch(0.985_0.001_106.423)] transition-colors",
                                    !selected && "text-[oklch(0.518_0.253_323.949)] font-medium"
                                )}
                            >
                                <UserIcon size={11} className="text-[oklch(0.923_0.003_48.717)]" />
                                All sellers
                            </button>
                            {sellers.map(s => (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => { onChange(s.id); setOpen(false) }}
                                    className={cn(
                                        "flex items-center gap-2 w-full px-3 py-2 text-xs text-left hover:bg-[oklch(0.985_0.001_106.423)] transition-colors",
                                        value === s.id && "text-[oklch(0.518_0.253_323.949)] font-medium"
                                    )}
                                >
                                    <div className="flex size-5 items-center justify-center bg-[oklch(0.518_0.253_323.949/0.08)] text-[oklch(0.518_0.253_323.949)] text-[9px] font-bold shrink-0">
                                        {s.name[0]?.toUpperCase()}
                                    </div>
                                    {s.name}
                                </button>
                            ))}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    )
}

export default function AdminItemsPage() {
    const [search, setSearch] = useState("")
    const [buyerSearch, setBuyerSearch] = useState("")
    const [statusFilter, setStatusFilter] = useState<ItemStatus>("COMPLETED")
    const [sellerFilter, setSellerFilter] = useState("all")

    const debouncedSearch = useDebouncedValue(search, 300)
    const debouncedBuyerSearch = useDebouncedValue(buyerSearch, 300)

    const { data: users } = useUsers()
    const sellers = useMemo(
        () => users?.filter(u => u.role === "SELLER" && u.isActive) ?? [],
        [users]
    )

    const { data: agingCount } = useAgingCount()

    // All items (no status filter) for counts
    const { data: allItems } = useItems({
        sellerId: sellerFilter === "all" ? undefined : sellerFilter,
        search: debouncedSearch || undefined,
        buyerSearch: debouncedBuyerSearch || undefined,
    })

    const statusCounts = useMemo(() => {
        const counts: Partial<Record<ItemStatus, number>> = {}
        if (!allItems) return counts
        counts["all"] = allItems.length
        for (const item of allItems) {
            counts[item.status as ItemStatus] = (counts[item.status as ItemStatus] ?? 0) + 1
        }
        return counts
    }, [allItems])

    const { data: items, isLoading } = useItems({
        status: statusFilter === "all" ? undefined : statusFilter,
        sellerId: sellerFilter === "all" ? undefined : sellerFilter,
        search: debouncedSearch || undefined,
        buyerSearch: debouncedBuyerSearch || undefined,
    })

    const hasFilters = !!(search || buyerSearch || sellerFilter !== "all")

    function clearFilters() {
        setSearch("")
        setBuyerSearch("")
        setSellerFilter("all")
    }

    return (
        <div className="min-h-full px-6 py-8 lg:px-10 max-w-7xl mx-auto">
            <PageHeader
                label="Items"
                title="Reconciliation"
                description="Review and confirm item statuses against platform orders."
            />

            <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-6"
            >
                {/* Aging alert */}
                <AnimatePresence>
                    {agingCount && agingCount > 0 ? (
                        <motion.div
                            variants={fadeUp}
                            className="flex items-start gap-3 border border-orange-200 bg-orange-50 px-4 py-3"
                        >
                            <AlertTriangleIcon size={14} className="text-orange-600 shrink-0 mt-0.5" />
                            <p className="text-xs text-orange-800">
                                <span className="font-semibold">
                                    {agingCount} item{agingCount !== 1 ? "s have" : " has"} been waiting too long.
                                </span>
                                {" "}Filter by{" "}
                                <button
                                    type="button"
                                    onClick={() => setStatusFilter("COMPLETED")}
                                    className="font-semibold underline underline-offset-2 hover:text-orange-900 transition-colors"
                                >
                                    For Recon
                                </button>
                                {" "}to address them.
                            </p>
                        </motion.div>
                    ) : null}
                </AnimatePresence>

                {/* Filters */}
                <motion.div variants={fadeUp} className="flex flex-col gap-3">
                    {/* Status pill tabs */}
                    <StatusTabs
                        value={statusFilter}
                        onChange={setStatusFilter}
                        counts={statusCounts}
                    />

                    {/* Search + seller row */}
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                            <SearchIcon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[oklch(0.923_0.003_48.717)] pointer-events-none" />
                            <Input
                                placeholder="Search item or category…"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="pl-8 h-9 w-56 text-xs"
                            />
                            {search && (
                                <button type="button" onClick={() => setSearch("")}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.147_0.004_49.25)]">
                                    <XIcon size={12} />
                                </button>
                            )}
                        </div>

                        <div className="relative">
                            <SearchIcon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[oklch(0.923_0.003_48.717)] pointer-events-none" />
                            <Input
                                placeholder="Search buyer…"
                                value={buyerSearch}
                                onChange={e => setBuyerSearch(e.target.value)}
                                className="pl-8 h-9 w-44 text-xs"
                            />
                            {buyerSearch && (
                                <button type="button" onClick={() => setBuyerSearch("")}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.147_0.004_49.25)]">
                                    <XIcon size={12} />
                                </button>
                            )}
                        </div>

                        <SellerFilterButton
                            value={sellerFilter}
                            sellers={sellers}
                            onChange={setSellerFilter}
                        />

                        <AnimatePresence>
                            {hasFilters && (
                                <motion.button
                                    type="button"
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: "auto" }}
                                    exit={{ opacity: 0, width: 0 }}
                                    transition={{ duration: 0.15 }}
                                    onClick={clearFilters}
                                    className="overflow-hidden flex items-center gap-1 text-[10px] font-medium text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.518_0.253_323.949)] transition-colors whitespace-nowrap"
                                >
                                    <XIcon size={11} />
                                    Clear filters
                                </motion.button>
                            )}
                        </AnimatePresence>

                        {!isLoading && items && (
                            <span className="text-[10px] text-[oklch(0.553_0.013_58.071)] ml-auto">
                                {items.length} item{items.length !== 1 ? "s" : ""}
                            </span>
                        )}
                    </div>
                </motion.div>

                {/* Loading */}
                {isLoading && (
                    <div className="flex items-center justify-center py-16">
                        <Spinner size="md" />
                    </div>
                )}

                {/* Table */}
                {!isLoading && items && (
                    <motion.div variants={fadeUp}>
                        <ReconciliationTable items={items} />
                    </motion.div>
                )}
            </motion.div>
        </div>
    )
}