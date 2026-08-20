// features/categories/schemas/categories.schema.ts

import { z } from "zod"

export const createCategorySchema = z.object({
    name: z.string().min(1, "Category name is required"),
})

export const updateCategorySchema = z.object({
    name: z.string().min(1, "Category name is required"),
})

export const addQuickPriceSchema = z.object({
    price: z
        .number({ error: "Price must be a number" })
        .positive("Price must be greater than 0"),
})

export const updateQuickPriceSchema = z.object({
    price: z
        .number({ error: "Price must be a number" })
        .positive("Price must be greater than 0"),
})

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
export type AddQuickPriceInput = z.infer<typeof addQuickPriceSchema>
export type UpdateQuickPriceInput = z.infer<typeof updateQuickPriceSchema>