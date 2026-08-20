// features/items/index.ts

// Schemas
export {
    addItemSchema,
    addBundleSchema,
    updateItemStatusSchema,
    bulkUpdateItemStatusSchema,
    reAddItemSchema,
} from "./schemas/items.schema"
export type {
    AddItemInput,
    AddBundleInput,
    UpdateItemStatusInput,
    BulkUpdateItemStatusInput,
    ReAddItemInput,
} from "./schemas/items.schema"

// Types
export type { ItemRow, SaleItemRow } from "./types/items.types"

// Client services
export {
    getItems,
    getItem,
    addItem,
    addBundle,
    updateItemStatus,
    bulkUpdateItemStatus,
    reAddItem,
} from "./services/items.service"

// Hooks
export {
    useItems,
    useItem,
    useAddItem,
    useAddBundle,
    useUpdateItemStatus,
    useBulkUpdateItemStatus,
    useReAddItem,
} from "./hooks/use-items"

// Note: item.service.ts (Prisma/server-side) is NOT exported here.
// Import directly in API routes:
// import { ... } from "@/features/items/services/item.service"