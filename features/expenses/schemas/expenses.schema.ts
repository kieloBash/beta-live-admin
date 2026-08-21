// features/expenses/schemas/expenses.schema.ts

import { z } from "zod"

export const createExpenseSchema = z.object({
    type: z.enum(["PLATFORM_FEE", "SHIPPING", "OTHER"]),
    amount: z.number().positive("Amount must be greater than 0"),
    note: z.string().optional(),
})

export const updateExpenseSchema = z.object({
    type: z.enum(["PLATFORM_FEE", "SHIPPING", "OTHER"]).optional(),
    amount: z.number().positive("Amount must be greater than 0").optional(),
    note: z.string().optional(),
})

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>