// features/sales/schemas/sales.schema.ts

import { z } from "zod"

export const updateSaleSchema = z.object({
    manualFreebieBonus: z.number().int().min(0).optional(),
})

export type UpdateSaleInput = z.infer<typeof updateSaleSchema>