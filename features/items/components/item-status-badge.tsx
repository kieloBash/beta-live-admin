import { cn } from "@/lib/utils"
import { CheckCircleIcon, ClockIcon, CircleIcon, XCircleIcon, UndoIcon } from "lucide-react"

type Status =
    | "PENDING"
    | "COMPLETED"
    | "SOLD_CONFIRMED"
    | "JOYJOY"
    | "RETURNED_TO_SELLER"

type Props = {
    status: Status
    size?: "sm" | "md"
}

export const STATUS_CONFIG: Record<Status, {
    label: string
    icon: React.ElementType
    className: string
    dot: string
}> = {
    PENDING: {
        label: "Pending",
        icon: CircleIcon,
        className: "bg-[oklch(0.985_0.001_106.423)] text-[oklch(0.553_0.013_58.071)] border-[oklch(0.923_0.003_48.717)]",
        dot: "bg-[oklch(0.923_0.003_48.717)]",
    },
    COMPLETED: {
        label: "For Recon",
        icon: ClockIcon,
        className: "bg-blue-50 text-blue-700 border-blue-200",
        dot: "bg-blue-400",
    },
    SOLD_CONFIRMED: {
        label: "Confirmed",
        icon: CheckCircleIcon,
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
    },
    JOYJOY: {
        label: "JoyJoy",
        icon: XCircleIcon,
        className: "bg-amber-50 text-amber-700 border-amber-200",
        dot: "bg-amber-400",
    },
    RETURNED_TO_SELLER: {
        label: "Returned",
        icon: UndoIcon,
        className: "bg-red-50 text-red-600 border-red-200",
        dot: "bg-red-400",
    },
}

export type { Status }

export function ItemStatusBadge({ status, size = "md" }: Props) {
    const cfg = STATUS_CONFIG[status]
    return (
        <span className={cn(
            "inline-flex items-center gap-1 border font-semibold",
            size === "sm"
                ? "text-[9px] tracking-widest uppercase px-1.5 py-px"
                : "text-[10px] tracking-widest uppercase px-1.5 py-0.5",
            cfg.className
        )}>
            <span className={cn("size-1.5 rounded-full shrink-0", cfg.dot)} />
            {cfg.label}
        </span>
    )
}