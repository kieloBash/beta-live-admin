// features/settings/services/settings.service.ts

import api from "@/lib/axios"
import type { SettingsMap, UpdateSettingsInput } from "@/features/settings"

export async function getSettings(): Promise<SettingsMap> {
    const { data } = await api.get<{ data: SettingsMap }>("/settings")
    return data.data
}

export async function updateSettings(input: UpdateSettingsInput): Promise<SettingsMap> {
    const { data } = await api.patch<{ data: SettingsMap }>("/settings", input)
    return data.data
}