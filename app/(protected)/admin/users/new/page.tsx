// app/(protected)/admin/users/new/page.tsx

"use client"

import Link from "next/link"
import { UserForm } from "@/features/users/components/user-form"
import { ChevronLeftIcon } from "lucide-react"

export default function NewUserPage() {
    return (
        <div className="px-6 py-10 max-w-xl mx-auto">

            <Link
                href="/admin/users"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
                <ChevronLeftIcon className="w-4 h-4" />
                Back to users
            </Link>

            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-foreground font-heading">New user</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Create a new seller or admin account.
                </p>
            </div>

            <UserForm mode="create" />

        </div>
    )
}