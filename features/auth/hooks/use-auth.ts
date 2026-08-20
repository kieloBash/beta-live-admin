"use client"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { login } from "@/features/auth"
import { useAuthStore } from "@/features/auth"
import type { LoginInput } from "@/features/auth"

export function useLogin() {
    const router = useRouter()
    const setAuth = useAuthStore((s) => s.setAuth)

    return useMutation({
        mutationFn: (input: LoginInput) => login(input),
        onSuccess: (response) => {
            const { token, user } = response.data
            setAuth(user, token)
            router.push("/admin/dashboard")
        },
    })
}