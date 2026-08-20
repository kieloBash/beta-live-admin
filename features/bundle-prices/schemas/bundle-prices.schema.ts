// features/bundle-prices/schemas/bundle-prices.schema.ts

import { z } from "zod"

export const createBundlePriceSchema = z.object({
    componentPrices: z
        .array(
            z
                .number({ error: "Each price must be a number" })
                .positive("Price must be greater than 0")
        )
        .min(2, "A bundle must have at least 2 component prices"),
    bundleTotal: z
        .number({ error: "Bundle total must be a number" })
        .positive("Bundle total must be greater than 0"),
    pfDiscount: z
        .number({ error: "PF discount must be a number" })
        .min(0, "PF discount cannot be negative"),
})

export const updateBundlePriceSchema = createBundlePriceSchema

export type CreateBundlePriceInput = z.infer<typeof createBundlePriceSchema>
export type UpdateBundlePriceInput = z.infer<typeof updateBundlePriceSchema>