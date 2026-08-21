// hooks/use-toast-feedback.ts

"use client"

import { useState, useCallback } from "react"

type ToastState = {
    message: string
    type: "success" | "error"
    visible: boolean
}

export function useToastFeedback() {
    const [toast, setToast] = useState<ToastState>({
        message: "",
        type: "success",
        visible: false,
    })

    const showToast = useCallback(
        (message: string, type: "success" | "error" = "success") => {
            setToast({ message, type, visible: true })
            setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500)
        },
        []
    )

    return { toast, showToast }
}