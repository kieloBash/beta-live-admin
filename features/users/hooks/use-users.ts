// features/users/hooks/use-users.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
    getUsers,
    getUser,
    createUser,
    updateUser,
    changePassword,
} from "@/features/users"
import type {
    CreateUserInput,
    UpdateUserInput,
    ChangePasswordInput,
} from "@/features/users"

const QUERY_KEY = "users"

export function useUsers() {
    return useQuery({
        queryKey: [QUERY_KEY],
        queryFn: getUsers,
    })
}

export function useUser(id: string) {
    return useQuery({
        queryKey: [QUERY_KEY, id],
        queryFn: () => getUser(id),
        enabled: !!id,
    })
}

export function useCreateUser() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: CreateUserInput) => createUser(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useUpdateUser(id: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: UpdateUserInput) => updateUser(id, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, id] })
        },
    })
}

export function useChangePassword(id: string) {
    return useMutation({
        // confirmPassword is stripped inside users.service.ts before hitting the API
        mutationFn: (input: ChangePasswordInput) => changePassword(id, input),
    })
}