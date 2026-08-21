// features/settings/index.ts

// Schemas
export { updateSettingsSchema } from "./schemas/settings.schema"
export type { UpdateSettingsInput, SettingsMap } from "./schemas/settings.schema"

// Client services
export { getSettings, updateSettings } from "./services/settings.service"

// Hooks
export { useSettings, useUpdateSettings } from "./hooks/use-settings"

// Note: setting.service.ts (Prisma/server-side) is NOT exported here.
// Import directly in API routes:
// import { ... } from "@/features/settings/services/setting.service"