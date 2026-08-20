// features/bundle-prices/hooks/use-bundle-prices.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
    getBundlePrices,
    createBundlePrice,
    updateBundlePrice,
    deleteBundlePrice,
} from "@/features/bundle-prices"
import type {
    CreateBundlePriceInput,
    UpdateBundlePriceInput,
} from "@/features/bundle-prices"

const QUERY_KEY = "bundle-prices"

export function useBundlePrices() {
    return useQuery({
        queryKey: [QUERY_KEY],
        queryFn: getBundlePrices,
    })
}

export function useCreateBundlePrice() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: CreateBundlePriceInput) => createBundlePrice(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useUpdateBundlePrice(id: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: UpdateBundlePriceInput) => updateBundlePrice(id, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useDeleteBundlePrice() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => deleteBundlePrice(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}