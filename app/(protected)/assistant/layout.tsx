"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useAuthStore } from "@/features/auth"
import { cn } from "@/lib/utils"
import {
    ClipboardListIcon,
    PackageIcon,
    LogOutIcon,
    MenuIcon,
    XIcon,
    ChevronRightIcon,
} from "lucide-react"

const NAV_ITEMS = [
    { label: "Shifts", href: "/assistant/shifts", icon: ClipboardListIcon },
    { label: "Reconciliation", href: "/assistant/items", icon: PackageIcon },
]

function NavItem({ href, icon: Icon, label, onClick }: {
    href: string
    icon: React.ElementType
    label: string
    onClick?: () => void
}) {
    const pathname = usePathname()
    const active = pathname === href || pathname.startsWith(href + "/")

    return (
        <Link
            href={href}
            onClick={onClick}
            className={cn(
                "group relative flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium tracking-wide transition-all duration-150",
                active
                    ? "text-[oklch(0.518_0.253_323.949)]"
                    : "text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.147_0.004_49.25)]"
            )}
        >
            {active && (
                <motion.span
                    layoutId="assistant-nav-indicator"
                    className="absolute inset-0 bg-[oklch(0.518_0.253_323.949/0.07)]"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                />
            )}
            <Icon
                size={13}
                className={cn(
                    "relative shrink-0 transition-colors",
                    active
                        ? "text-[oklch(0.518_0.253_323.949)]"
                        : "text-[oklch(0.923_0.003_48.717)] group-hover:text-[oklch(0.553_0.013_58.071)]"
                )}
            />
            <span className="relative flex-1">{label}</span>
            {active && (
                <ChevronRightIcon size={9} className="relative text-[oklch(0.518_0.253_323.949/0.5)]" />
            )}
        </Link>
    )
}

function SidebarContent({ onClose }: { onClose?: () => void }) {
    const router = useRouter()
    const user = useAuthStore((s) => s.user)
    const clearAuth = useAuthStore((s) => s.clearAuth)

    async function handleSignOut() {
        await clearAuth()
        router.push("/login")
        onClose?.()
    }

    return (
        <div className="flex h-full flex-col bg-white">
            {/* Header */}
            <div className="flex h-14 items-center justify-between border-b border-[oklch(0.923_0.003_48.717)] px-4">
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
                {onClose && (
                    <button
                        onClick={onClose}
                        className="flex size-7 items-center justify-center text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.147_0.004_49.25)] transition-colors"
                    >
                        <XIcon size={15} />
                    </button>
                )}
            </div>

            {/* Role badge */}
            <div className="px-4 py-3 border-b border-[oklch(0.923_0.003_48.717)]">
                <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[oklch(0.553_0.013_58.071)]">
                    Assistant Owner
                </span>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-2 py-4">
                <p className="mb-1 px-3 text-[9px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.923_0.003_48.717)]">
                    Workspace
                </p>
                {NAV_ITEMS.map((item) => (
                    <NavItem key={item.href} {...item} onClick={onClose} />
                ))}

                {/* Read-only notice */}
                <div className="mt-6 mx-2 border border-[oklch(0.923_0.003_48.717)] bg-[oklch(0.985_0.001_106.423)] px-3 py-3">
                    <p className="text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.553_0.013_58.071)] mb-1">
                        Read-only access
                    </p>
                    <p className="text-[10px] font-light leading-relaxed text-[oklch(0.553_0.013_58.071)]">
                        You can view shifts and reconcile items. Revenue and sales data are not accessible.
                    </p>
                </div>
            </nav>

            {/* User footer */}
            <div className="border-t border-[oklch(0.923_0.003_48.717)] p-3">
                <div className="mb-2 flex items-center gap-2.5 px-2">
                    <div className="flex size-7 shrink-0 items-center justify-center bg-[oklch(0.553_0.013_58.071/0.08)]">
                        <span className="text-[10px] font-semibold text-[oklch(0.553_0.013_58.071)]">
                            {user?.name?.[0]?.toUpperCase() ?? "A"}
                        </span>
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                            {user?.name}
                        </p>
                        <p className="truncate text-[9px] text-[oklch(0.553_0.013_58.071)]">
                            @{user?.username}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 px-2 py-1.5 text-xs text-[oklch(0.553_0.013_58.071)] hover:text-destructive transition-colors"
                >
                    <LogOutIcon size={12} />
                    Sign out
                </button>
            </div>
        </div>
    )
}

export default function AssistantLayout({ children }: { children: React.ReactNode }) {
    const [mobileOpen, setMobileOpen] = useState(false)

    useEffect(() => {
        const onResize = () => { if (window.innerWidth >= 1024) setMobileOpen(false) }
        window.addEventListener("resize", onResize)
        return () => window.removeEventListener("resize", onResize)
    }, [])

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[oklch(0.985_0.001_106.423)]">

            {/* Desktop sidebar */}
            <aside className="hidden lg:block w-52 shrink-0 border-r border-[oklch(0.923_0.003_48.717)] overflow-y-auto">
                <SidebarContent />
            </aside>

            {/* Mobile overlay + drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            key="overlay"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setMobileOpen(false)}
                            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
                        />
                        <motion.aside
                            key="drawer"
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
                            className="fixed inset-y-0 left-0 z-50 w-52 border-r border-[oklch(0.923_0.003_48.717)] lg:hidden"
                        >
                            <SidebarContent onClose={() => setMobileOpen(false)} />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* Main */}
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Mobile topbar */}
                <div className="flex h-14 shrink-0 items-center gap-3 border-b border-[oklch(0.923_0.003_48.717)] bg-white px-4 lg:hidden">
                    <button
                        onClick={() => setMobileOpen(true)}
                        className="flex size-8 items-center justify-center text-[oklch(0.553_0.013_58.071)] hover:text-[oklch(0.147_0.004_49.25)] transition-colors"
                        aria-label="Open navigation"
                    >
                        <MenuIcon size={17} />
                    </button>
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">Live</span>
                        <span className="size-1.5 rounded-full bg-[oklch(0.518_0.253_323.949)]" />
                        <span className="text-xs font-semibold tracking-widest uppercase text-[oklch(0.147_0.004_49.25)]">Admin</span>
                    </div>
                </div>

                <main className="flex-1 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    )
}