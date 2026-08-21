// features/auth/hooks/use-auth.ts
"use client"
import type { LoginInput } from "@/features/auth"
import { login, useAuthStore } from "@/features/auth"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/navigation"

const ROLE_DEFAULTS: Record<string, string> = {
    ADMIN: "/admin/dashboard",
    SELLER: "/seller/live",
    ASSISTANT_OWNER: "/assistant/shifts",
}

export function useLogin() {
    const router = useRouter()
    const setAuth = useAuthStore((s) => s.setAuth)

    return useMutation({
        mutationFn: (input: LoginInput) => login(input),
        onSuccess: (response) => {
            const { token, user } = response.data
            setAuth(user, token)
            const dest = ROLE_DEFAULTS[user.role] ?? "/login"
            router.push(dest)
        },
    })
}