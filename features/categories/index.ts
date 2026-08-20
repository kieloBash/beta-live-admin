// features/categories/index.ts

// Schemas
export {
    createCategorySchema,
    updateCategorySchema,
    addQuickPriceSchema,
    updateQuickPriceSchema,
} from "./schemas/categories.schema"
export type {
    CreateCategoryInput,
    UpdateCategoryInput,
    AddQuickPriceInput,
    UpdateQuickPriceInput,
} from "./schemas/categories.schema"

// Types
export type {
    CategoryRow,
    CategoryWithQuickPrices,
    QuickPriceRow,
} from "./types/categories.types"

// Client services (axios) — used by hooks and components
export {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory,
    addQuickPrice,
    updateQuickPrice,
    deleteQuickPrice,
} from "./services/categories.service"

// Hooks
export {
    useCategories,
    useCategory,
    useCreateCategory,
    useUpdateCategory,
    useDeleteCategory,
    useAddQuickPrice,
    useUpdateQuickPrice,
    useDeleteQuickPrice,
} from "./hooks/use-categories"
