// features/auth/services/auth.service.ts

import api from "@/lib/axios"
import type { LoginInput, LoginResponse } from "@/features/auth"

export async function login(input: LoginInput): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>("/auth/login", input)
    return data
}