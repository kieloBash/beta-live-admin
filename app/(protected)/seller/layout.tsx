// app/(protected)/seller/layout.tsx

"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuthStore } from "@/features/auth"
import { cn } from "@/lib/utils"
import {
    LayoutDashboardIcon,
    RadioIcon,
    ClipboardListIcon,
    TrophyIcon,
    ReceiptIcon,
    LogOutIcon,
} from "lucide-react"

const NAV_ITEMS = [
    { label: "Dashboard", href: "/seller/dashboard", icon: LayoutDashboardIcon },
    { label: "Live", href: "/seller/live", icon: RadioIcon },
    { label: "Shifts", href: "/seller/shifts", icon: ClipboardListIcon },
    { label: "My Sales", href: "/seller/sales", icon: ReceiptIcon },
    { label: "Leaderboard", href: "/seller/leaderboard", icon: TrophyIcon },
]

export default function SellerLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const router = useRouter()
    const user = useAuthStore((s) => s.user)
    const clearAuth = useAuthStore((s) => s.clearAuth)

    async function handleSignOut() {
        await clearAuth()
        router.push("/login")
    }

    return (
        <div className="flex min-h-screen bg-background">

            {/* Sidebar */}
            <aside className="w-56 shrink-0 border-r border-border flex flex-col bg-sidebar">

                {/* Brand */}
                <div className="px-4 py-5 border-b border-sidebar-border">
                    <p className="text-xs uppercase tracking-widest text-sidebar-foreground/50 font-heading">
                        LiveAdmin
                    </p>
                    <p className="text-sm font-semibold text-sidebar-foreground font-heading mt-0.5">
                        Seller
                    </p>
                </div>

                {/* Nav */}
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
                                {item.label}
                            </Link>
                        )
                    })}
                </nav>

                {/* User + sign out */}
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

            {/* Main content */}
            <main className="flex-1 overflow-y-auto">
                {children}
            </main>

        </div>
    )
}