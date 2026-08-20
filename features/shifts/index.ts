// features/shifts/index.ts

// Schemas
export {
    shiftBlockSchema,
    bulkCreateShiftsSchema,
    updateShiftSchema,
    claimShiftSchema,
    acknowledgeAlertSchema,
} from "./schemas/shifts.schema"
export type {
    ShiftBlockInput,
    BulkCreateShiftsInput,
    UpdateShiftInput,
    ClaimShiftInput,
} from "./schemas/shifts.schema"

// Types
export type {
    ShiftRow,
    ShiftClaimRow,
    WeeklyShiftGrid,
} from "./types/shifts.types"

// Client services
export {
    getShifts,
    getShift,
    bulkCreateShifts,
    updateShift,
    claimShift,
    completeClaim,
    acknowledgeAlert,
    getAlertCount,
    removeClaim,
} from "./services/shifts.service"

// Hooks
export {
    useShifts,
    useShift,
    useShiftAlertCount,
    useBulkCreateShifts,
    useUpdateShift,
    useClaimShift,
    useCompleteClaim,
    useAcknowledgeAlert,
    useRemoveClaim,
} from "./hooks/use-shifts"

// Note: shift.service.ts (Prisma/server-side) is NOT exported here.
// Import directly in API routes:
// import { ... } from "@/features/shifts/services/shift.service"