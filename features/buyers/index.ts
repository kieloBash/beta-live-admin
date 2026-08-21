// features/buyers/index.ts

// Schemas
export {
    createBuyerSchema,
    updateBuyerSchema,
    assignTagSchema,
} from "./schemas/buyers.schema"
export type {
    CreateBuyerInput,
    UpdateBuyerInput,
    AssignTagInput,
} from "./schemas/buyers.schema"

// Types
export type { BuyerRow, BuyerWithTags, SimilarBuyer } from "./types/buyers.types"

// Client services
export {
    getBuyers,
    searchBuyers,
    findSimilarBuyers,
    getBuyer,
    createBuyer,
    updateBuyer,
    assignTag,
    removeTag,
    blockBuyer,
    unblockBuyer,
} from "./services/buyers.service"

// Hooks
export {
    useBuyers,
    useSearchBuyers,
    useSimilarBuyers,
    useBuyer,
    useCreateBuyer,
    useUpdateBuyer,
    useAssignTag,
    useRemoveTag,
    useBlockBuyer,
} from "./hooks/use-buyers"

// Note: buyer.service.ts (Prisma/server-side) is NOT exported here.
// Import directly in API routes:
// import { ... } from "@/features/buyers/services/buyer.service"