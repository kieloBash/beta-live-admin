// app/(protected)/admin/dashboard/page.tsx

"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/features/auth"
import { useSalesSummary, useTopSellers } from "@/features/sales"
import { useShiftAlertCount, useShifts } from "@/features/shifts"
import { useItems } from "@/features/items"
import { useAgingCount } from "@/features/reports/hooks/use-reports"
import { formatBusinessDate, manilaBusinessDate, getWeekStart } from "@/lib/utils/timezone"
import { Button } from "@/components/ui/button"
import { AlertTriangleIcon, LogOutIcon } from "lucide-react"

const PLATFORM_LABELS: Record<string, string> = {
    SHOPEE: "Shopee",
    TIKTOK: "TikTok",
    FACEBOOK: "Facebook",
    OTHER: "Other",
}

export default function AdminDashboardPage() {
    const router = useRouter()
    const user = useAuthStore((s) => s.user)
    const clearAuth = useAuthStore((s) => s.clearAuth)

    const today = new Date()
    const todayDate = formatBusinessDate(today)
    const weekStart = formatBusinessDate(getWeekStart(today))

    const { data: todaySummary } = useSalesSummary({
        dateFrom: todayDate,
        dateTo: todayDate,
    })

    const { data: topSellers } = useTopSellers({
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

    async function handleSignOut() {
        await clearAuth()
        router.push("/login")
    }

    return (
        <div className="min-h-screen bg-background">

            <header className="border-b border-border px-6 py-4 flex items-center justify-between">
                <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                        LiveAdmin
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        {today.toLocaleDateString("en-PH", {
                            weekday: "long", month: "long", day: "numeric", year: "numeric",
                        })}
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-sm font-medium text-foreground">{user?.name}</p>
                        <p className="text-xs text-muted-foreground">Admin</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleSignOut}>
                        <LogOutIcon className="w-3.5 h-3.5 mr-1.5" />
                        Sign out
                    </Button>
                </div>
            </header>

            <div className="px-6 py-10 max-w-6xl mx-auto space-y-10">

                {alertCount && alertCount > 0 ? (
                    <div className="flex items-center gap-3 px-4 py-3 border border-amber-200 bg-amber-50 text-amber-800 text-sm">
                        <AlertTriangleIcon className="w-4 h-4 shrink-0" />
                        <span>
                            {alertCount} unacknowledged backup shift alert{alertCount !== 1 ? "s" : ""}.
                        </span>
                        <Link href="/admin/shifts" className="underline font-medium ml-auto">
                            View shifts →
                        </Link>
                    </div>
                ) : null}

                {agingCount && agingCount > 0 ? (
                    <div className="flex items-center gap-3 px-4 py-3 border border-orange-200 bg-orange-50 text-orange-800 text-sm">
                        <AlertTriangleIcon className="w-4 h-4 shrink-0" />
                        <span>
                            {agingCount} item{agingCount !== 1 ? "s" : ""} pending reconciliation for too long.
                        </span>
                        <Link href="/admin/items" className="underline font-medium ml-auto">
                            Reconcile now →
                        </Link>
                    </div>
                ) : null}

                <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading mb-3">
                        Today at a glance
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                            { label: "Revenue", value: `₱${(todaySummary?.totalRevenue ?? 0).toLocaleString("en-PH")}`, href: "/admin/sales" },
                            { label: "Items sold", value: (todaySummary?.totalItems ?? 0).toLocaleString(), href: "/admin/items" },
                            { label: "Active shifts", value: activeShiftsCount.toString(), href: "/admin/shifts" },
                            { label: "Pending reconciliation", value: todayPending.length.toString(), href: "/admin/items" },
                        ].map((stat) => (
                            <Link key={stat.label} href={stat.href}>
                                <div className="border border-border p-5 hover:bg-muted/30 transition-colors cursor-pointer">
                                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                                        {stat.label}
                                    </p>
                                    <p className="text-3xl font-bold text-foreground font-heading mt-2">
                                        {stat.value}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {topSellers && topSellers.length > 0 && (
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                                Seller performance today
                            </p>
                            <Link href="/admin/sales" className="text-xs text-primary hover:underline">
                                View all sales →
                            </Link>
                        </div>
                        <div className="border border-border">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-muted/50">
                                        <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Seller</th>
                                        <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Items</th>
                                        <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Revenue</th>
                                        <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Platforms</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topSellers.map((seller) => (
                                        <tr key={seller.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                                            <td className="px-4 py-3">
                                                <p className="font-medium text-foreground">{seller.name}</p>
                                                <p className="text-xs text-muted-foreground">@{seller.username}</p>
                                            </td>
                                            <td className="px-4 py-3 font-semibold">{seller.totalItems}</td>
                                            <td className="px-4 py-3 font-semibold">₱{seller.totalRevenue.toLocaleString("en-PH")}</td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap gap-1">
                                                    {Object.entries(seller.platforms).sort(([, a], [, b]) => b - a).map(([platform, count]) => (
                                                        <span key={platform} className="text-xs px-1.5 py-0.5 border border-border text-muted-foreground">
                                                            {PLATFORM_LABELS[platform] ?? platform}: {count}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading mb-3">
                        Quick actions
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                            { label: "Create shifts", href: "/admin/shifts/create" },
                            { label: "Reconcile items", href: "/admin/items" },
                            { label: "Manage users", href: "/admin/users" },
                            { label: "View buyers", href: "/admin/buyers" },
                        ].map((link) => (
                            <Link key={link.href} href={link.href}>
                                <div className="border border-border px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/30 transition-colors text-center">
                                    {link.label}
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    )
}