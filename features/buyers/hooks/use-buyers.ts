// features/buyers/hooks/use-buyers.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import {
    getBuyers,
    searchBuyers,
    findSimilarBuyers,
    getBuyer,
    createBuyer,
    updateBuyer,
    assignTag,
    removeTag,
} from "@/features/buyers"
import { blockBuyer, unblockBuyer } from "@/features/buyers/services/buyers.service"
import type { CreateBuyerInput, UpdateBuyerInput, AssignTagInput } from "@/features/buyers"

const QUERY_KEY = "buyers"

export function useBuyers(params?: { search?: string }) {
    return useQuery({
        queryKey: [QUERY_KEY, params],
        queryFn: () => getBuyers(params),
    })
}

export function useSearchBuyers(search: string) {
    const debounced = useDebouncedValue(search, 300)
    return useQuery({
        queryKey: [QUERY_KEY, "search", debounced],
        queryFn: () => searchBuyers(debounced),
        enabled: debounced.length > 0,
    })
}

export function useSimilarBuyers(name: string) {
    const debounced = useDebouncedValue(name, 400)
    return useQuery({
        queryKey: [QUERY_KEY, "similar", debounced],
        queryFn: () => findSimilarBuyers(debounced),
        enabled: debounced.length >= 2,
    })
}

export function useBuyer(id: string) {
    return useQuery({
        queryKey: [QUERY_KEY, id],
        queryFn: () => getBuyer(id),
        enabled: !!id,
    })
}

export function useCreateBuyer() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: CreateBuyerInput) => createBuyer(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useUpdateBuyer(id: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: UpdateBuyerInput) => updateBuyer(id, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, id] })
        },
    })
}

export function useAssignTag(buyerId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: AssignTagInput) => assignTag(buyerId, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, buyerId] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useRemoveTag(buyerId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (tagId: string) => removeTag(buyerId, tagId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, buyerId] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useBlockBuyer(buyerId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (action: "block" | "unblock") =>
            action === "block" ? blockBuyer(buyerId) : unblockBuyer(buyerId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, buyerId] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}