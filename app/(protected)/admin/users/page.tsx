// app/(protected)/admin/users/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useUsers } from "@/features/users"
import { UserStatusBadge } from "@/features/users/components/user-status-badge"
import { PlusIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

const ROLE_LABELS: Record<string, string> = {
    ADMIN: "Admin",
    SELLER: "Seller",
    ASSISTANT_OWNER: "Assistant Owner",
}

export default function UsersPage() {
    const { data: users, isLoading, error } = useUsers()
    const [search, setSearch] = useState("")

    const filtered = users?.filter((u) => {
        const q = search.toLowerCase()
        return (
            u.name.toLowerCase().includes(q) ||
            u.username.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q)
        )
    })

    return (
        <div className="px-6 py-10 max-w-5xl mx-auto">

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">Users</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage seller and admin accounts.
                    </p>
                </div>
                <Button render={
                    <Link href="/admin/users/new">
                        <PlusIcon className="w-4 h-4 mr-1" />
                        New user
                    </Link>
                }>
                </Button>
            </div>

            <div className="mb-4">
                <Input
                    placeholder="Search by name, username, or email…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="max-w-sm"
                />
            </div>

            {isLoading && (
                <p className="text-sm text-muted-foreground">Loading users…</p>
            )}

            {error && (
                <p className="text-sm text-destructive">Failed to load users.</p>
            )}

            {filtered && (
                <div className="border border-border">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border bg-muted/50">
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Name</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Username</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Email</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Role</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                                        No users found.
                                    </td>
                                </tr>
                            )}
                            {filtered.map((user) => (
                                <tr
                                    key={user.id}
                                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                                >
                                    <td className="px-4 py-3 font-medium text-foreground">{user.name}</td>
                                    <td className="px-4 py-3 text-muted-foreground">@{user.username}</td>
                                    <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                                    <td className="px-4 py-3 text-muted-foreground">{ROLE_LABELS[user.role]}</td>
                                    <td className="px-4 py-3">
                                        <UserStatusBadge isActive={user.isActive} />
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button render={
                                            <Link href={`/admin/users/${user.id}`}>Edit</Link>
                                        } variant="ghost" size="sm">
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    )
}