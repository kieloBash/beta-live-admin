"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { useAuthStore } from "@/features/auth"
import { useSalesSummary, useTopSellers } from "@/features/sales"
import { useShiftAlertCount, useShifts } from "@/features/shifts"
import { useItems } from "@/features/items"
import { useAgingCount } from "@/features/reports/hooks/use-reports"
import { formatBusinessDate, manilaBusinessDate, getWeekStart } from "@/lib/utils/timezone"
import { PageHeader } from "@/components/layout/page-header"
import { Spinner } from "@/components/ui/spinner"
import {
    AlertTriangleIcon,
    ArrowRightIcon,
    TrendingUpIcon,
    PackageIcon,
    ClockIcon,
    AlertCircleIcon,
    ChevronRightIcon,
} from "lucide-react"
import { staggerContainer, fadeUp } from "@/lib/motion"

const PLATFORM_LABELS: Record<string, string> = {
    SHOPEE: "Shopee",
    TIKTOK: "TikTok",
    FACEBOOK: "Facebook",
    OTHER: "Other",
}

const PLATFORM_COLORS: Record<string, string> = {
    SHOPEE: "text-orange-600 bg-orange-50 border-orange-100",
    TIKTOK: "text-slate-700 bg-slate-50 border-slate-200",
    FACEBOOK: "text-blue-600 bg-blue-50 border-blue-100",
    OTHER: "text-[oklch(0.553_0.013_58.071)] bg-[oklch(0.985_0.001_106.423)] border-[oklch(0.923_0.003_48.717)]",
}

export default function AdminDashboardPage() {
    const router = useRouter()
    const user = useAuthStore((s) => s.user)

    const today = new Date()
    const todayDate = formatBusinessDate(today)
    const weekStart = formatBusinessDate(getWeekStart(today))

    const { data: todaySummary, isLoading: summaryLoading } = useSalesSummary({
        dateFrom: todayDate,
        dateTo: todayDate,
    })
    const { data: topSellers, isLoading: sellersLoading } = useTopSellers({
        dateFrom: todayDate,
        dateTo: todayDate,
    })
    const { data: alertCount } = useShiftAlertCount()
    const { data: agingCount } = useAgingCount()

    const { data: pendingItems } = useItems({ status: "COMPLETED" })
    const todayPending = pendingItems?.filter((item) => {
        const itemDate = manilaBusinessDate(new Date(item.createdAt)).toISOString().split("T")[0]
        return itemDate === todayDate
    }) ?? []

    const { data: shifts } = useShifts({ weekStart })
    const todayShifts = shifts?.filter((s) => {
        const shiftDate = manilaBusinessDate(new Date(s.date)).toISOString().split("T")[0]
        return shiftDate === todayDate
    }) ?? []
    const activeShiftsCount = todayShifts.filter((s) => s.status === "ACTIVE").length

    const stats = [
        {
            label: "Revenue today",
            value: summaryLoading
                ? null
                : `₱${(todaySummary?.totalRevenue ?? 0).toLocaleString("en-PH")}`,
            icon: TrendingUpIcon,
            href: "/admin/sales",
            accent: true,
        },
        {
            label: "Items sold",
            value: summaryLoading ? null : (todaySummary?.totalItems ?? 0).toLocaleString(),
            icon: PackageIcon,
            href: "/admin/items",
            accent: false,
        },
        {
            label: "Active shifts",
            value: activeShiftsCount.toString(),
            icon: ClockIcon,
            href: "/admin/shifts",
            accent: false,
        },
        {
            label: "Pending reconciliation",
            value: todayPending.length.toString(),
            icon: AlertCircleIcon,
            href: "/admin/items",
            accent: false,
        },
    ]

    const quickActions = [
        { label: "Create shifts", href: "/admin/shifts/create" },
        { label: "Reconcile items", href: "/admin/items" },
        { label: "Manage users", href: "/admin/users" },
        { label: "View buyers", href: "/admin/buyers" },
    ]

    return (
        <div className="min-h-full px-6 py-8 lg:px-10">
            <PageHeader
                label={today.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                title={`Good ${today.getHours() < 12 ? "morning" : today.getHours() < 17 ? "afternoon" : "evening"}, ${user?.name?.split(" ")[0] ?? "Admin"}.`}
                description="Here's what's happening in your store today."
            />

            <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-8"
            >
                {/* ── Alerts ── */}
                {((alertCount && alertCount > 0) || (agingCount && agingCount > 0)) && (
                    <motion.div variants={fadeUp} className="flex flex-col gap-2">
                        {alertCount && alertCount > 0 ? (
                            <div className="flex items-center gap-3 border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                                <AlertTriangleIcon size={13} className="shrink-0" />
                                <span>
                                    {alertCount} unacknowledged backup shift alert{alertCount !== 1 ? "s" : ""}.
                                </span>
                                <Link
                                    href="/admin/shifts"
                                    className="ml-auto flex items-center gap-1 font-medium underline underline-offset-2 hover:text-amber-900 transition-colors"
                                >
                                    View shifts <ArrowRightIcon size={11} />
                                </Link>
                            </div>
                        ) : null}

                        {agingCount && agingCount > 0 ? (
                            <div className="flex items-center gap-3 border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-orange-800">
                                <AlertTriangleIcon size={13} className="shrink-0" />
                                <span>
                                    {agingCount} item{agingCount !== 1 ? "s" : ""} pending reconciliation for too long.
                                </span>
                                <Link
                                    href="/admin/items"
                                    className="ml-auto flex items-center gap-1 font-medium underline underline-offset-2 hover:text-orange-900 transition-colors"
                                >
                                    Reconcile now <ArrowRightIcon size={11} />
                                </Link>
                            </div>
                        ) : null}
                    </motion.div>
                )}

                {/* ── Stat cards ── */}
                <motion.div variants={fadeUp}>
                    <p className="mb-3 text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.553_0.013_58.071)]">
                        Today at a glance
                    </p>
                    <div className="grid grid-cols-2 gap-px bg-[oklch(0.923_0.003_48.717)] lg:grid-cols-4">
                        {stats.map((stat) => {
                            const Icon = stat.icon
                            return (
                                <Link key={stat.label} href={stat.href}>
                                    <motion.div
                                        whileHover={{ backgroundColor: "oklch(0.97 0.001 106.424)" }}
                                        className="group flex flex-col gap-4 bg-white p-5 transition-colors duration-150 cursor-pointer h-full"
                                    >
                                        <div className="flex items-center justify-between">
                                            <Icon
                                                size={14}
                                                className={stat.accent
                                                    ? "text-[oklch(0.518_0.253_323.949)]"
                                                    : "text-[oklch(0.923_0.003_48.717)] group-hover:text-[oklch(0.553_0.013_58.071)] transition-colors"}
                                            />
                                            <ChevronRightIcon
                                                size={11}
                                                className="text-[oklch(0.923_0.003_48.717)] opacity-0 group-hover:opacity-100 transition-opacity"
                                            />
                                        </div>
                                        <div>
                                            {stat.value === null ? (
                                                <Spinner size="sm" className="mb-1" />
                                            ) : (
                                                <p className={[
                                                    "text-2xl font-light tracking-tight",
                                                    stat.accent
                                                        ? "text-[oklch(0.518_0.253_323.949)]"
                                                        : "text-[oklch(0.147_0.004_49.25)]"
                                                ].join(" ")}>
                                                    {stat.value}
                                                </p>
                                            )}
                                            <p className="mt-1 text-[10px] font-medium tracking-wide uppercase text-[oklch(0.553_0.013_58.071)]">
                                                {stat.label}
                                            </p>
                                        </div>
                                    </motion.div>
                                </Link>
                            )
                        })}
                    </div>
                </motion.div>

                {/* ── Seller performance table ── */}
                {(sellersLoading || (topSellers && topSellers.length > 0)) && (
                    <motion.div variants={fadeUp}>
                        <div className="mb-3 flex items-center justify-between">
                            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.553_0.013_58.071)]">
                                Seller performance today
                            </p>
                            <Link
                                href="/admin/sales"
                                className="flex items-center gap-1 text-[10px] font-medium tracking-wide text-[oklch(0.518_0.253_323.949)] hover:underline underline-offset-2 transition-colors"
                            >
                                View all sales <ArrowRightIcon size={10} />
                            </Link>
                        </div>

                        <div className="border border-[oklch(0.923_0.003_48.717)] bg-white">
                            {sellersLoading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Spinner size="sm" />
                                </div>
                            ) : (
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)]">
                                            {["Seller", "Items", "Revenue", "Platforms"].map((h) => (
                                                <th
                                                    key={h}
                                                    className="px-4 py-3 text-left text-[9px] font-semibold tracking-[0.14em] uppercase text-[oklch(0.553_0.013_58.071)]"
                                                >
                                                    {h}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {topSellers?.map((seller, i) => (
                                            <motion.tr
                                                key={seller.id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: i * 0.05 }}
                                                className="border-b border-[oklch(0.923_0.003_48.717)] last:border-0 hover:bg-[oklch(0.985_0.001_106.423)] transition-colors"
                                            >
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="flex size-6 shrink-0 items-center justify-center bg-[oklch(0.518_0.253_323.949/0.08)] text-[oklch(0.518_0.253_323.949)]">
                                                            <span className="text-[9px] font-semibold">{seller.name[0].toUpperCase()}</span>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">{seller.name}</p>
                                                            <p className="text-[10px] text-[oklch(0.553_0.013_58.071)]">@{seller.username}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className="text-sm font-light text-[oklch(0.147_0.004_49.25)]">
                                                        {seller.totalItems}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className="text-sm font-light text-[oklch(0.518_0.253_323.949)]">
                                                        ₱{seller.totalRevenue.toLocaleString("en-PH")}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="flex flex-wrap gap-1">
                                                        {Object.entries(seller.platforms)
                                                            .sort(([, a], [, b]) => b - a)
                                                            .map(([platform, count]) => (
                                                                <span
                                                                    key={platform}
                                                                    className={[
                                                                        "text-[9px] font-medium tracking-wide px-1.5 py-0.5 border",
                                                                        PLATFORM_COLORS[platform] ?? PLATFORM_COLORS.OTHER,
                                                                    ].join(" ")}
                                                                >
                                                                    {PLATFORM_LABELS[platform] ?? platform} · {count}
                                                                </span>
                                                            ))}
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* ── Quick actions ── */}
                <motion.div variants={fadeUp}>
                    <p className="mb-3 text-[10px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.553_0.013_58.071)]">
                        Quick actions
                    </p>
                    <div className="grid grid-cols-2 gap-px bg-[oklch(0.923_0.003_48.717)] sm:grid-cols-4">
                        {quickActions.map((action) => (
                            <Link key={action.href} href={action.href}>
                                <motion.div
                                    whileHover={{ backgroundColor: "oklch(0.97 0.001 106.424)" }}
                                    className="group flex items-center justify-between bg-white px-4 py-4 transition-colors duration-150 cursor-pointer"
                                >
                                    <span className="text-xs font-medium text-[oklch(0.553_0.013_58.071)] group-hover:text-[oklch(0.147_0.004_49.25)] transition-colors">
                                        {action.label}
                                    </span>
                                    <ArrowRightIcon
                                        size={12}
                                        className="text-[oklch(0.923_0.003_48.717)] opacity-0 group-hover:opacity-100 group-hover:text-[oklch(0.518_0.253_323.949)] transition-all"
                                    />
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                </motion.div>
            </motion.div>
        </div>
    )
}