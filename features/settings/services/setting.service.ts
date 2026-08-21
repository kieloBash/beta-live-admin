// features/settings/services/setting.service.ts

import prisma from "@/lib/prisma"
import type { SettingsMap, UpdateSettingsInput } from "@/features/settings/schemas/settings.schema"

const DEFAULTS: SettingsMap = {
    freebie_threshold: 800,
    pf_discount_default: 50,
    shift_morning_start: 5,
    shift_morning_end: 10,
    shift_afternoon_start: 11,
    shift_afternoon_end: 17,
    shift_evening_start: 18,
    shift_evening_end: 24,
    buyer_similarity_threshold: 0.3,
    daily_email_enabled: false,
    daily_email_recipients: "",
    daily_email_time: "23:59",
    copy_message_template: `Hi [buyer]! 🛍️\n\nHere's your order summary:\n[items_detailed]\n\nTotal: [total]\nFreebies: [freebies]\nPayment: [payment]\nPlatform: [platform]\n\nThank you for your purchase! 💕`,
    aging_alert_days: 3,
    auto_tag_enabled: true,
    auto_tag_purchase_threshold: 5,
}

export async function getSettings(): Promise<SettingsMap> {
    const rows = await prisma.setting.findMany()
    const map: Record<string, string> = {}
    for (const row of rows) map[row.key] = row.value

    return {
        freebie_threshold: parseInt(map.freebie_threshold ?? String(DEFAULTS.freebie_threshold)),
        pf_discount_default: parseFloat(map.pf_discount_default ?? String(DEFAULTS.pf_discount_default)),
        shift_morning_start: parseInt(map.shift_morning_start ?? String(DEFAULTS.shift_morning_start)),
        shift_morning_end: parseInt(map.shift_morning_end ?? String(DEFAULTS.shift_morning_end)),
        shift_afternoon_start: parseInt(map.shift_afternoon_start ?? String(DEFAULTS.shift_afternoon_start)),
        shift_afternoon_end: parseInt(map.shift_afternoon_end ?? String(DEFAULTS.shift_afternoon_end)),
        shift_evening_start: parseInt(map.shift_evening_start ?? String(DEFAULTS.shift_evening_start)),
        shift_evening_end: parseInt(map.shift_evening_end ?? String(DEFAULTS.shift_evening_end)),
        buyer_similarity_threshold: parseFloat(map.buyer_similarity_threshold ?? String(DEFAULTS.buyer_similarity_threshold)),
        daily_email_enabled: map.daily_email_enabled === "true",
        daily_email_recipients: map.daily_email_recipients ?? DEFAULTS.daily_email_recipients,
        daily_email_time: map.daily_email_time ?? DEFAULTS.daily_email_time,
        copy_message_template: map.copy_message_template ?? DEFAULTS.copy_message_template,
        aging_alert_days: parseInt(map.aging_alert_days ?? String(DEFAULTS.aging_alert_days)),
        auto_tag_enabled: map.auto_tag_enabled !== "false",
        auto_tag_purchase_threshold: parseInt(map.auto_tag_purchase_threshold ?? String(DEFAULTS.auto_tag_purchase_threshold)),
    }
}

export async function updateSettings(input: UpdateSettingsInput): Promise<SettingsMap> {
    const entries = Object.entries(input).filter(([, v]) => v !== undefined) as [string, unknown][]
    for (const [key, value] of entries) {
        await prisma.setting.upsert({
            where: { key },
            update: { value: String(value) },
            create: { key, value: String(value) },
        })
    }
    return getSettings()
}

export async function getSetting(key: keyof SettingsMap): Promise<string> {
    const row = await prisma.setting.findUnique({ where: { key } })
    return row?.value ?? String(DEFAULTS[key])
}