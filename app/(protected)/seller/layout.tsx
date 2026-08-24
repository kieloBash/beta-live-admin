"use client"

import { useAuthStore } from "@/features/auth"
import { cn } from "@/lib/utils"
import { AnimatePresence, motion } from "framer-motion"
import {
    ClipboardListIcon,
    LayoutDashboardIcon,
    LogOutIcon,
    PlusSquareIcon,
    RadioIcon,
    ReceiptIcon,
    TrophyIcon,
    WalletIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

const NAV_ITEMS = [
    { label: "Dashboard", href: "/seller/dashboard", icon: LayoutDashboardIcon },
    { label: "Live", href: "/seller/live", icon: RadioIcon },
    { label: "Shifts", href: "/seller/shifts", icon: ClipboardListIcon },
    { label: "Bulk Add", href: "/seller/bulk", icon: PlusSquareIcon },
    { label: "My Sales", href: "/seller/sales", icon: ReceiptIcon },
    { label: "My Payroll", href: "/seller/payroll", icon: WalletIcon },
    { label: "Leaderboard", href: "/seller/leaderboard", icon: TrophyIcon },
]

function BottomTab({ href, icon: Icon, label, primary }: {
    href: string
    icon: React.ElementType
    label: string
    primary?: boolean
}) {
    const pathname = usePathname()
    const active = pathname === href || pathname.startsWith(href + "/")

    return (
        <Link
            href={href}
            className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2 min-h-[56px]"
        >
            {/* Active background pill */}
            {active && !primary && (
                <motion.span
                    layoutId="seller-tab-indicator"
                    className="absolute inset-x-2 inset-y-1 bg-[oklch(0.518_0.253_323.949/0.07)]"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
                />
            )}

            {primary ? (
                /* Live tab — elevated center button */
                <div className="relative -mt-5 flex flex-col items-center gap-1">
                    <motion.div
                        whileTap={{ scale: 0.92 }}
                        className={cn(
                            "flex size-12 items-center justify-center bg-gradient-to-br from-[oklch(0.518_0.253_323.949)] to-[oklch(0.592_0.249_0.584)] shadow-lg shadow-[oklch(0.518_0.253_323.949/0.3)]",
                            active && "shadow-[oklch(0.518_0.253_323.949/0.5)]"
                        )}
                    >
                        {/* Pulse ring when active */}
                        {active && (
                            <motion.span
                                animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute size-12 bg-[oklch(0.518_0.253_323.949/0.3)]"
                            />
                        )}
                        <Icon
                            size={18}
                            className="relative text-white"
                        />
                    </motion.div>
                    <span className={cn(
                        "text-[9px] font-semibold tracking-widest uppercase transition-colors",
                        active
                            ? "text-[oklch(0.518_0.253_323.949)]"
                            : "text-[oklch(0.553_0.013_58.071)]"
                    )}>
                        {label}
                    </span>
                </div>
            ) : (
                /* Regular tab */
                <>
                    <Icon
                        size={17}
                        className={cn(
                            "relative transition-colors duration-150",
                            active
                                ? "text-[oklch(0.518_0.253_323.949)]"
                                : "text-[oklch(0.923_0.003_48.717)]"
                        )}
                    />
                    <span className={cn(
                        "relative text-[9px] font-semibold tracking-widest uppercase transition-colors duration-150",
                        active
                            ? "text-[oklch(0.518_0.253_323.949)]"
                            : "text-[oklch(0.553_0.013_58.071)]"
                    )}>
                        {label}
                    </span>
                </>
            )}
        </Link>
    )
}

export default function SellerLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const user = useAuthStore((s) => s.user)
    const clearAuth = useAuthStore((s) => s.clearAuth)

    async function handleSignOut() {
        await clearAuth()
        router.push("/login")
    }

    return (
        <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[oklch(0.985_0.001_106.423)]">

            {/* Top bar */}
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-[oklch(0.923_0.003_48.717)] bg-white px-5">
                <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">
                        Live
                    </span>
                    <motion.span
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                        className="size-1.5 rounded-full bg-[oklch(0.518_0.253_323.949)]"
                    />
                    <span className="text-xs font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">
                        Admin
                    </span>
                </div>

                {/* User + sign out */}
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <div className="flex size-6 items-center justify-center bg-[oklch(0.518_0.253_323.949/0.08)]">
                            <span className="text-[9px] font-semibold text-[oklch(0.518_0.253_323.949)]">
                                {user?.name?.[0]?.toUpperCase() ?? "S"}
                            </span>
                        </div>
                        <span className="text-xs font-medium text-[oklch(0.147_0.004_49.25)] hidden sm:block">
                            {user?.name?.split(" ")[0]}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-[oklch(0.553_0.013_58.071)] hover:text-destructive transition-colors"
                    >
                        <LogOutIcon size={12} />
                        <span className="hidden sm:block">Sign out</span>
                    </button>
                </div>
            </header>

            {/* Page content — padded bottom for tab bar */}
            <main className="flex-1 overflow-y-auto pb-[calc(64px+env(safe-area-inset-bottom))]">
                <AnimatePresence mode="wait">
                    {children}
                </AnimatePresence>
            </main>

            {/* Bottom tab bar */}
            <nav
                className="fixed bottom-0 inset-x-0 z-40 flex items-stretch border-t border-[oklch(0.923_0.003_48.717)] bg-white/95 backdrop-blur-xl"
                style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            >
                {NAV_ITEMS.map((item) => (
                    <BottomTab key={item.href} {...item} />
                ))}
            </nav>
        </div>
    )
}