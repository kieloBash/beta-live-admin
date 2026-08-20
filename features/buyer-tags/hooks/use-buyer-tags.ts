// features/buyer-tags/hooks/use-buyer-tags.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
    getBuyerTags,
    createBuyerTag,
    deleteBuyerTag,
} from "@/features/buyer-tags"
import type { CreateBuyerTagInput } from "@/features/buyer-tags"

const QUERY_KEY = "buyer-tags"

export function useBuyerTags() {
    return useQuery({
        queryKey: [QUERY_KEY],
        queryFn: getBuyerTags,
    })
}

export function useCreateBuyerTag() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: CreateBuyerTagInput) => createBuyerTag(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useDeleteBuyerTag() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => deleteBuyerTag(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}