// features/items/schemas/items.schema.ts

import { z } from "zod"

export const addItemSchema = z.object({
    categoryId: z.string().min(1, "Category is required"),
    price: z
        .number({ error: "Price must be a number" })
        .positive("Price must be greater than 0"),
    platform: z.enum(["SHOPEE", "TIKTOK", "FACEBOOK", "OTHER"]),
    paymentType: z.enum(["COD", "PREPAID"]),
    discountAmount: z.number().min(0),
    notes: z.string().optional(),
    buyerId: z.string().min(1, "Buyer is required"),
    shiftClaimId: z.string().min(1, "Shift claim is required"),
})

export const addBundleSchema = z.object({
    bundlePriceId: z.string().min(1, "Bundle is required"),
    categoryIds: z
        .array(z.string().min(1, "Category is required"))
        .min(2, "Bundle must have at least 2 items"),
    platform: z.enum(["SHOPEE", "TIKTOK", "FACEBOOK", "OTHER"]),
    paymentType: z.enum(["COD", "PREPAID"]),
    pfDiscount: z.number().min(0),
    buyerId: z.string().min(1, "Buyer is required"),
    shiftClaimId: z.string().min(1, "Shift claim is required"),
})

export const updateItemStatusSchema = z.object({
    status: z.enum([
        "COMPLETED",
        "SOLD_CONFIRMED",
        "JOYJOY",
        "RETURNED_TO_SELLER",
    ]),
})

export const bulkUpdateItemStatusSchema = z.object({
    itemIds: z.array(z.string()).min(1, "Select at least one item"),
    status: z.enum([
        "COMPLETED",
        "SOLD_CONFIRMED",
        "JOYJOY",
        "RETURNED_TO_SELLER",
    ]),
})

export const reAddItemSchema = z.object({
    shiftClaimId: z.string().min(1, "Shift claim is required"),
    buyerId: z.string().min(1, "Buyer is required"),
    platform: z.enum(["SHOPEE", "TIKTOK", "FACEBOOK", "OTHER"]),
    paymentType: z.enum(["COD", "PREPAID"]),
    discountAmount: z.number().min(0),
})

export type AddItemInput = z.infer<typeof addItemSchema>
export type AddBundleInput = z.infer<typeof addBundleSchema>
export type UpdateItemStatusInput = z.infer<typeof updateItemStatusSchema>
export type BulkUpdateItemStatusInput = z.infer<typeof bulkUpdateItemStatusSchema>
export type ReAddItemInput = z.infer<typeof reAddItemSchema>