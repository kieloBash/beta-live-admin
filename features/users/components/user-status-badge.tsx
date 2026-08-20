// features/users/components/user-status-badge.tsx

type Props = {
    isActive: boolean
}

export function UserStatusBadge({ isActive }: Props) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 border ${isActive
                ? "bg-green-50 text-green-700 border-green-200"
                : "bg-muted text-muted-foreground border-border"
                }`}
        >
            <span
                className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-green-500" : "bg-muted-foreground"
                    }`}
            />
            {isActive ? "Active" : "Inactive"}
        </span>
    )
}