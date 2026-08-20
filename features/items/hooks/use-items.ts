// features/items/hooks/use-items.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
    getItems,
    getItem,
    addItem,
    addBundle,
    updateItemStatus,
    bulkUpdateItemStatus,
    reAddItem,
} from "@/features/items"
import type {
    AddItemInput,
    AddBundleInput,
    UpdateItemStatusInput,
    BulkUpdateItemStatusInput,
    ReAddItemInput,
} from "@/features/items"

const QUERY_KEY = "items"

export function useItems(params?: {
    shiftClaimId?: string
    sellerId?: string
    status?: string
    search?: string
    buyerSearch?: string
}) {
    return useQuery({
        queryKey: [QUERY_KEY, params],
        queryFn: () => getItems(params),
    })
}

export function useItem(id: string) {
    return useQuery({
        queryKey: [QUERY_KEY, id],
        queryFn: () => getItem(id),
        enabled: !!id,
    })
}

export function useAddItem() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: AddItemInput) => addItem(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: ["sales"] })
        },
    })
}

export function useAddBundle() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: AddBundleInput) => addBundle(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: ["sales"] })
        },
    })
}

export function useUpdateItemStatus() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ id, input }: { id: string; input: UpdateItemStatusInput }) =>
            updateItemStatus(id, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useBulkUpdateItemStatus() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: BulkUpdateItemStatusInput) => bulkUpdateItemStatus(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useReAddItem() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ id, input }: { id: string; input: ReAddItemInput }) =>
            reAddItem(id, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: ["sales"] })
        },
    })
}