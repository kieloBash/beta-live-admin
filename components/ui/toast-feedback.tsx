// components/ui/toast-feedback.tsx

"use client"

import { CheckCircleIcon, XCircleIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type Props = {
    message: string
    type: "success" | "error"
    visible: boolean
}

export function ToastFeedback({ message, type, visible }: Props) {
    return (
        <div
            className={cn(
                "fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-3 border shadow-lg text-sm font-medium transition-all duration-300",
                visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none",
                type === "success"
                    ? "bg-background border-green-300 text-green-700"
                    : "bg-background border-destructive/30 text-destructive"
            )}
        >
            {type === "success" ? (
                <CheckCircleIcon className="w-4 h-4 shrink-0" />
            ) : (
                <XCircleIcon className="w-4 h-4 shrink-0" />
            )}
            {message}
        </div>
    )
}