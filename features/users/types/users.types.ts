// features/users/types/users.types.ts

export type UserRow = {
    id: string
    name: string
    username: string
    email: string
    role: "ADMIN" | "SELLER" | "ASSISTANT_OWNER"
    isActive: boolean
    commissionRate: string | null
    dailyRate: string | null
    createdAt: string
}