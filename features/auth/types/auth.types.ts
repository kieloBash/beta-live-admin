// features/auth/types/auth.types.ts

export type AuthUser = {
    id: string
    name: string
    username: string
    email: string
    role: "ADMIN" | "SELLER" | "ASSISTANT_OWNER"
}

export type LoginResponse = {
    data: {
        token: string
        user: AuthUser
    }
}