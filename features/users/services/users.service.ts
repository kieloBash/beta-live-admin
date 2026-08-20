// features/users/services/users.service.ts

import api from "@/lib/axios"
import type { UserRow } from "@/features/users"
import type {
    CreateUserInput,
    UpdateUserInput,
    ChangePasswordInput,
} from "@/features/users"

export async function getUsers(): Promise<UserRow[]> {
    const { data } = await api.get<{ data: UserRow[] }>("/users")
    return data.data
}

export async function getUser(id: string): Promise<UserRow> {
    const { data } = await api.get<{ data: UserRow }>(`/users/${id}`)
    return data.data
}

export async function createUser(input: CreateUserInput): Promise<UserRow> {
    const { data } = await api.post<{ data: UserRow }>("/users", input)
    return data.data
}

export async function updateUser(
    id: string,
    input: UpdateUserInput
): Promise<UserRow> {
    const { data } = await api.patch<{ data: UserRow }>(`/users/${id}`, input)
    return data.data
}

export async function changePassword(
    id: string,
    input: ChangePasswordInput
): Promise<void> {
    // confirmPassword is stripped here — only password is sent to the API
    await api.patch(`/users/${id}/password`, { password: input.password })
}