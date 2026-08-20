// features/items/components/item-status-badge.tsx

type Status =
    | "PENDING"
    | "COMPLETED"
    | "SOLD_CONFIRMED"
    | "JOYJOY"
    | "RETURNED_TO_SELLER"

type Props = { status: Status }

const STATUS_CONFIG: Record<
    Status,
    { label: string; className: string }
> = {
    PENDING: {
        label: "Pending",
        className: "bg-muted text-muted-foreground border-border",
    },
    COMPLETED: {
        label: "Completed",
        className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    SOLD_CONFIRMED: {
        label: "Sold Confirmed",
        className: "bg-green-50 text-green-700 border-green-200",
    },
    JOYJOY: {
        label: "JoyJoy",
        className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    RETURNED_TO_SELLER: {
        label: "Returned",
        className: "bg-red-50 text-red-700 border-red-200",
    },
}

export function ItemStatusBadge({ status }: Props) {
    const config = STATUS_CONFIG[status]
    return (
        <span
            className={`inline-flex items-center text-xs font-medium px-2 py-0.5 border ${config.className}`}
        >
            {config.label}
        </span>
    )
}