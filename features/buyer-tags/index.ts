// features/buyer-tags/index.ts

// Schemas
export { createBuyerTagSchema } from "./schemas/buyer-tags.schema"
export type { CreateBuyerTagInput } from "./schemas/buyer-tags.schema"

// Types
export type { BuyerTagRow } from "./types/buyer-tags.types"

// Client services
export {
    getBuyerTags,
    createBuyerTag,
    deleteBuyerTag,
} from "./services/buyer-tags.service"

// Hooks
export {
    useBuyerTags,
    useCreateBuyerTag,
    useDeleteBuyerTag,
} from "./hooks/use-buyer-tags"

// Note: buyer-tag.service.ts (Prisma/server-side) is NOT exported here.
// Import directly in API routes:
// import { ... } from "@/features/buyer-tags/services/buyer-tag.service"