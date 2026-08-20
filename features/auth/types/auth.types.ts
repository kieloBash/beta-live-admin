export type AuthUser = {
    id: string
    name: string
    email: string
    role: "ADMIN" | "SELLER" | "ASSISTANT_OWNER"
}

export type LoginResponse = {
    data: {
        token: string
        user: AuthUser
    }
}