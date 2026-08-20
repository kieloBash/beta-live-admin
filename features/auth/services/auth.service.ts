import api from "@/lib/axios"
import type { LoginInput } from "@/features/auth"
import type { LoginResponse } from "@/features/auth"

export async function login(input: LoginInput): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>("/auth/login", input)
    return data
}