// features/shifts/components/backup-alert-badge.tsx

"use client"

import { useShiftAlertCount } from "@/features/shifts"

export function BackupAlertBadge() {
    const { data: count } = useShiftAlertCount()

    if (!count || count === 0) return null

    return (
        <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold bg-destructive text-white rounded-full">
            {count > 99 ? "99+" : count}
        </span>
    )
}