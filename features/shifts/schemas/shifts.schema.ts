// features/shifts/schemas/shifts.schema.ts

import { z } from "zod"

export const shiftBlockSchema = z.object({
    date: z.string().min(1, "Date is required"), // ISO date string YYYY-MM-DD
    shiftType: z.enum(["MORNING", "AFTERNOON", "EVENING"]),
    assignedSellerId: z.string().nullable().optional(),
})

export const bulkCreateShiftsSchema = z.object({
    blocks: z
        .array(shiftBlockSchema)
        .min(1, "Select at least one shift block"),
})

export const updateShiftSchema = z.object({
    assignedSellerId: z.string().nullable().optional(),
    status: z.enum(["OPEN", "ACTIVE", "COMPLETED"]).optional(),
})

export const claimShiftSchema = z.object({
    sellerId: z.string().min(1, "Seller is required"),
})

export const acknowledgeAlertSchema = z.object({
    acknowledged: z.boolean(),
})

export type ShiftBlockInput = z.infer<typeof shiftBlockSchema>
export type BulkCreateShiftsInput = z.infer<typeof bulkCreateShiftsSchema>
export type UpdateShiftInput = z.infer<typeof updateShiftSchema>
export type ClaimShiftInput = z.infer<typeof claimShiftSchema>