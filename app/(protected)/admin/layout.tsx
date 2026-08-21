// app/(protected)/admin/layout.tsx

"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuthStore } from "@/features/auth"
import { useShiftAlertCount } from "@/features/shifts"
import { cn } from "@/lib/utils"
import {
    LayoutDashboardIcon,
    UsersIcon,
    TagIcon,
    PackageIcon,
    ShoppingBagIcon,
    ClipboardListIcon,
    BarChart2Icon,
    LogOutIcon,
    RadioIcon,
    SettingsIcon,
    WalletIcon,
    TableIcon,
    CalculatorIcon,
} from "lucide-react"

const NAV_ITEMS = [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboardIcon },
    { label: "Users", href: "/admin/users", icon: UsersIcon },
    { label: "Catalog", href: "/admin/catalog", icon: PackageIcon },
    { label: "Buyers", href: "/admin/buyers", icon: ShoppingBagIcon },
    { label: "Buyer Tags", href: "/admin/buyer-tags", icon: TagIcon },
    { label: "Shifts", href: "/admin/shifts", icon: ClipboardListIcon, showAlert: true },
    { label: "Items", href: "/admin/items", icon: RadioIcon },
    { label: "Sales", href: "/admin/sales", icon: BarChart2Icon },
    { label: "Payroll", href: "/admin/payroll", icon: WalletIcon },
    { label: "Brackets", href: "/admin/commission-brackets", icon: TableIcon },
    { label: "Calculator", href: "/admin/calculator", icon: CalculatorIcon },
    { label: "Reports", href: "/admin/reports", icon: BarChart2Icon },
    { label: "Settings", href: "/admin/settings", icon: SettingsIcon },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const router = useRouter()
    const user = useAuthStore((s) => s.user)
    const clearAuth = useAuthStore((s) => s.clearAuth)
    const { data: alertCount } = useShiftAlertCount()

    async function handleSignOut() {
        await clearAuth()
        router.push("/login")
    }

    return (
        <div className="flex min-h-screen bg-background">

            <aside className="w-56 shrink-0 border-r border-border flex flex-col bg-sidebar">
                <div className="px-4 py-5 border-b border-sidebar-border">
                    <p className="text-xs uppercase tracking-widest text-sidebar-foreground/50 font-heading">
                        LiveAdmin
                    </p>
                    <p className="text-sm font-semibold text-sidebar-foreground font-heading mt-0.5">
                        Admin
                    </p>
                </div>

                <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
                    {NAV_ITEMS.map((item) => {
                        const isActive =
                            pathname === item.href || pathname.startsWith(item.href + "/")
                        const Icon = item.icon
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-2.5 px-3 py-2 text-sm transition-colors",
                                    isActive
                                        ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                )}
                            >
                                <Icon className="w-4 h-4 shrink-0" />
                                <span className="flex-1">{item.label}</span>
                                {item.showAlert && alertCount && alertCount > 0 ? (
                                    <span className="inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold bg-destructive text-white rounded-full">
                                        {alertCount > 9 ? "9+" : alertCount}
                                    </span>
                                ) : null}
                            </Link>
                        )
                    })}
                </nav>

                <div className="border-t border-sidebar-border px-4 py-4">
                    <p className="text-sm font-medium text-sidebar-foreground truncate">
                        {user?.name}
                    </p>
                    <p className="text-xs text-sidebar-foreground/50 truncate mb-3">
                        @{user?.username}
                    </p>
                    <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex items-center gap-2 text-xs text-sidebar-foreground/60 hover:text-destructive transition-colors"
                    >
                        <LogOutIcon className="w-3.5 h-3.5" />
                        Sign out
                    </button>
                </div>
            </aside>

            <main className="flex-1 overflow-y-auto">
                {children}
            </main>

        </div>
    )
}