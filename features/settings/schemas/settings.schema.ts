// features/settings/schemas/settings.schema.ts

import { z } from "zod"

export const updateSettingsSchema = z.object({
    freebie_threshold: z.number().int().min(1).optional(),
    pf_discount_default: z.number().min(0).optional(),
    shift_morning_start: z.number().int().min(0).max(23).optional(),
    shift_morning_end: z.number().int().min(0).max(24).optional(),
    shift_afternoon_start: z.number().int().min(0).max(23).optional(),
    shift_afternoon_end: z.number().int().min(0).max(24).optional(),
    shift_evening_start: z.number().int().min(0).max(23).optional(),
    shift_evening_end: z.number().int().min(0).max(24).optional(),
    buyer_similarity_threshold: z.number().min(0).max(1).optional(),
    daily_email_enabled: z.boolean().optional(),
    daily_email_recipients: z.string().optional(),
    daily_email_time: z.string().optional(),
    copy_message_template: z.string().optional(),
    aging_alert_days: z.number().int().min(1).optional(),
    auto_tag_enabled: z.boolean().optional(),
    auto_tag_purchase_threshold: z.number().int().min(1).optional(),
})

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>

export type SettingsMap = {
    freebie_threshold: number
    pf_discount_default: number
    shift_morning_start: number
    shift_morning_end: number
    shift_afternoon_start: number
    shift_afternoon_end: number
    shift_evening_start: number
    shift_evening_end: number
    buyer_similarity_threshold: number
    daily_email_enabled: boolean
    daily_email_recipients: string
    daily_email_time: string
    copy_message_template: string
    aging_alert_days: number
    auto_tag_enabled: boolean
    auto_tag_purchase_threshold: number
}