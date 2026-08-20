import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { AuthUser } from "@/features/auth"

type AuthState = {
    user: AuthUser | null
    token: string | null
    setAuth: (user: AuthUser, token: string) => void
    clearAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            setAuth: (user, token) => {
                localStorage.setItem("auth_token", token)
                set({ user, token })
            },
            clearAuth: async () => {
                localStorage.removeItem("auth_token")
                // Clear the HTTP-only cookie server-side
                await fetch("/api/auth/logout", { method: "POST" })
                set({ user: null, token: null })
                window.location.replace("/login")
            },
        }),
        {
            name: "auth-storage",
            partialize: (state) => ({ user: state.user, token: state.token }),
        }
    )
)