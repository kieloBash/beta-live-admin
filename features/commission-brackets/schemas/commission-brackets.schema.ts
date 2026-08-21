// features/commission-brackets/schemas/commission-brackets.schema.ts

import { z } from "zod"

export const createBracketSchema = z.object({
    loAmount: z.number().min(0),
    hiAmount: z.number().positive().nullable().optional(),
    rate: z.number().min(0).max(1),
    cashBonus: z.number().min(0),
    sortOrder: z.number().int().min(0),
})

export const updateBracketSchema = createBracketSchema.partial()

export type CreateBracketInput = z.infer<typeof createBracketSchema>
export type UpdateBracketInput = z.infer<typeof updateBracketSchema>