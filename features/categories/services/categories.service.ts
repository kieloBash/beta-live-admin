// features/categories/services/categories.service.ts

import api from "@/lib/axios"
import type {
    CategoryRow,
    CategoryWithQuickPrices,
    QuickPriceRow,
} from "@/features/categories"
import type {
    CreateCategoryInput,
    UpdateCategoryInput,
    AddQuickPriceInput,
    UpdateQuickPriceInput,
} from "@/features/categories"

export async function getCategories(): Promise<CategoryWithQuickPrices[]> {
    const { data } = await api.get<{ data: CategoryWithQuickPrices[] }>("/categories")
    return data.data
}

export async function getCategory(id: string): Promise<CategoryWithQuickPrices> {
    const { data } = await api.get<{ data: CategoryWithQuickPrices }>(`/categories/${id}`)
    return data.data
}

export async function createCategory(input: CreateCategoryInput): Promise<CategoryRow> {
    const { data } = await api.post<{ data: CategoryRow }>("/categories", input)
    return data.data
}

export async function updateCategory(
    id: string,
    input: UpdateCategoryInput
): Promise<CategoryRow> {
    const { data } = await api.patch<{ data: CategoryRow }>(`/categories/${id}`, input)
    return data.data
}

export async function deleteCategory(id: string): Promise<void> {
    await api.delete(`/categories/${id}`)
}

export async function addQuickPrice(
    categoryId: string,
    input: AddQuickPriceInput
): Promise<QuickPriceRow> {
    const { data } = await api.post<{ data: QuickPriceRow }>(
        `/categories/${categoryId}/quick-prices`,
        input
    )
    return data.data
}

export async function updateQuickPrice(
    categoryId: string,
    priceId: string,
    input: UpdateQuickPriceInput
): Promise<QuickPriceRow> {
    const { data } = await api.patch<{ data: QuickPriceRow }>(
        `/categories/${categoryId}/quick-prices/${priceId}`,
        input
    )
    return data.data
}

export async function deleteQuickPrice(
    categoryId: string,
    priceId: string
): Promise<void> {
    await api.delete(`/categories/${categoryId}/quick-prices/${priceId}`)
}