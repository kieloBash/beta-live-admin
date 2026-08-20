// features/buyers/schemas/buyers.schema.ts

import { z } from "zod"

export const createBuyerSchema = z.object({
    name: z.string().min(1, "Buyer name is required").max(100, "Name is too long"),
})

export const updateBuyerSchema = z.object({
    name: z.string().min(1, "Buyer name is required").max(100, "Name is too long"),
})

export const assignTagSchema = z.object({
    tagId: z.string().min(1, "Tag is required"),
})

export type CreateBuyerInput = z.infer<typeof createBuyerSchema>
export type UpdateBuyerInput = z.infer<typeof updateBuyerSchema>
export type AssignTagInput = z.infer<typeof assignTagSchema>