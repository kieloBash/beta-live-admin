// app/(protected)/admin/users/[userId]/page.tsx

"use client"

import { useUser } from "@/features/users"
import { ChangePasswordForm } from "@/features/users/components/change-password-form"
import { UserForm } from "@/features/users/components/user-form"
import { UserStatusBadge } from "@/features/users/components/user-status-badge"
import { ChevronLeftIcon } from "lucide-react"
import Link from "next/link"
import { use } from "react"

type Props = {
    params: Promise<{ userId: string }>
}

export default function EditUserPage({ params }: Props) {
    const { userId } = use(params)
    const { data: user, isLoading, error } = useUser(userId)

    if (isLoading) {
        return (
            <div className="px-6 py-10 max-w-xl mx-auto">
                <p className="text-sm text-muted-foreground">Loading…</p>
            </div>
        )
    }

    if (error || !user) {
        return (
            <div className="px-6 py-10 max-w-xl mx-auto">
                <p className="text-sm text-destructive">User not found.</p>
            </div>
        )
    }

    return (
        <div className="px-6 py-10 max-w-xl mx-auto">

            <Link
                href="/admin/users"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
                <ChevronLeftIcon className="w-4 h-4" />
                Back to users
            </Link>

            <div className="flex items-start justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">{user.name}</h1>
                    <p className="text-sm text-muted-foreground mt-1">@{user.username}</p>
                </div>
                <UserStatusBadge isActive={user.isActive} />
            </div>

            <UserForm mode="edit" user={user} />

            <div className="border-t border-border my-10" />

            <div className="mb-6">
                <h2 className="text-base font-semibold text-foreground font-heading">Change password</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Set a new password for this account.
                </p>
            </div>

            <ChangePasswordForm userId={userId} />

        </div>
    )
}