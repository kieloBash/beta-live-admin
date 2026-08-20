// features/categories/hooks/use-categories.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory,
    addQuickPrice,
    updateQuickPrice,
    deleteQuickPrice,
} from "@/features/categories"
import type {
    CreateCategoryInput,
    UpdateCategoryInput,
    AddQuickPriceInput,
    UpdateQuickPriceInput,
} from "@/features/categories"

const QUERY_KEY = "categories"

export function useCategories() {
    return useQuery({
        queryKey: [QUERY_KEY],
        queryFn: getCategories,
    })
}

export function useCategory(id: string) {
    return useQuery({
        queryKey: [QUERY_KEY, id],
        queryFn: () => getCategory(id),
        enabled: !!id,
    })
}

export function useCreateCategory() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: CreateCategoryInput) => createCategory(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useUpdateCategory(id: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: UpdateCategoryInput) => updateCategory(id, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, id] })
        },
    })
}

export function useDeleteCategory() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => deleteCategory(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useAddQuickPrice(categoryId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: AddQuickPriceInput) => addQuickPrice(categoryId, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, categoryId] })
        },
    })
}

export function useUpdateQuickPrice(categoryId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ priceId, input }: { priceId: string; input: UpdateQuickPriceInput }) =>
            updateQuickPrice(categoryId, priceId, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, categoryId] })
        },
    })
}

export function useDeleteQuickPrice(categoryId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (priceId: string) => deleteQuickPrice(categoryId, priceId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, categoryId] })
        },
    })
}