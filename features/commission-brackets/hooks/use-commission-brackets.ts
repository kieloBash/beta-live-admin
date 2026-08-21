// features/commission-brackets/hooks/use-commission-brackets.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "@/lib/axios"
import type { BracketRow } from "@/features/commission-brackets/services/commission-bracket.service"
import type { CreateBracketInput, UpdateBracketInput } from "@/features/commission-brackets/schemas/commission-brackets.schema"

const QUERY_KEY = "commission-brackets"

export function useCommissionBrackets() {
    return useQuery({
        queryKey: [QUERY_KEY],
        queryFn: async () => {
            const { data } = await api.get<{ data: BracketRow[] }>("/commission-brackets")
            return data.data
        },
    })
}

export function useCreateBracket() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (input: CreateBracketInput) => {
            const { data } = await api.post<{ data: BracketRow }>("/commission-brackets", input)
            return data.data
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
    })
}

export function useUpdateBracket() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: UpdateBracketInput }) => {
            const { data } = await api.patch<{ data: BracketRow }>(`/commission-brackets/${id}`, input)
            return data.data
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
    })
}

export function useDeleteBracket() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (id: string) => {
            await api.delete(`/commission-brackets/${id}`)
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
    })
}