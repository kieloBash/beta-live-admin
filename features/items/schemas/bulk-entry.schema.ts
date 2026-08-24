// features/items/schemas/bulk-entry.schema.ts

import { z } from "zod"

export const bulkItemRowSchema = z.object({
    categoryId: z.string().min(1, "Category required"),
    price: z.number().positive("Price required"),
    platform: z.enum(["SHOPEE", "TIKTOK", "FACEBOOK", "OTHER"]),
    paymentType: z.enum(["COD", "PREPAID"]),
    discountAmount: z.number().min(0).default(0),
    notes: z.string().optional(),
})

export const bulkBuyerEntrySchema = z.object({
    buyerId: z.string().min(1, "Buyer required"),
    buyerName: z.string(),
    items: z.array(bulkItemRowSchema).min(1, "At least one item required"),
})

export const bulkSubmitSchema = z.object({
    shiftClaimId: z.string().min(1, "Shift claim required"),
    entries: z.array(bulkBuyerEntrySchema).min(1, "At least one buyer required"),
})

export type BulkItemRow = z.infer<typeof bulkItemRowSchema>
export type BulkBuyerEntry = z.infer<typeof bulkBuyerEntrySchema>
export type BulkSubmitInput = z.infer<typeof bulkSubmitSchema>