"use client"

import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/features/auth"

export default function AdminDashboardPage() {
    const user = useAuthStore((s) => s.user)
    const clearAuth = useAuthStore((s) => s.clearAuth)

    function handleSignOut() {
        clearAuth()
    }

    return (
        <div className="min-h-screen bg-background">

            {/* Top bar */}
            <header className="border-b border-border px-6 py-4 flex items-center justify-between">
                <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">
                        LiveAdmin
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-sm font-medium text-foreground">{user?.name}</p>
                        <p className="text-xs text-muted-foreground">{user?.role}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleSignOut}>
                        Sign out
                    </Button>
                </div>
            </header>

            {/* Content */}
            <main className="px-6 py-10 max-w-5xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-2xl font-semibold text-foreground font-heading">
                        Welcome back, {user?.name?.split(" ")[0]}
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Here's what's happening today.
                    </p>
                </div>

                {/* Placeholder stat cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { label: "Total Sales Today", value: "—" },
                        { label: "Items Sold", value: "—" },
                        { label: "Active Live Sessions", value: "—" },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="border border-border bg-card p-5"
                        >
                            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
                                {stat.label}
                            </p>
                            <p className="text-3xl font-semibold text-foreground font-heading">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>
            </main>

        </div>
    )
}