// features/sales/index.ts

// Schemas
export { updateSaleSchema } from "./schemas/sales.schema"
export type { UpdateSaleInput } from "./schemas/sales.schema"

// Types
export type { SaleRow, AppliedBundleRow } from "./types/sales.types"

// Client services
export type { SaleParams, SalesSummary, TopSeller } from "./services/sales.service"
export {
    getSales,
    getSalesSummary,
    getTopSellers,
    exportSalesCSV,
    getSale,
    updateSale,
    voidSale,
    getBuyerSales,
} from "./services/sales.service"

// Hooks
export {
    useSales,
    useSalesSummary,
    useTopSellers,
    useExportSalesCSV,
    useSale,
    useBuyerSales,
    useUpdateSale,
    useVoidSale,
} from "./hooks/use-sales"

// Note: sale.service.ts (Prisma/server-side) is NOT exported here.
// Import directly in API routes:
// import { ... } from "@/features/sales/services/sale.service"