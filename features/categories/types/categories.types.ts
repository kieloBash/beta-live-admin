// features/categories/types/categories.types.ts

export type QuickPriceRow = {
    id: string
    categoryId: string
    price: string // Decimal comes back as string from Prisma JSON serialization
    createdAt: string
}

export type CategoryRow = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
}

export type CategoryWithQuickPrices = CategoryRow & {
    quickPrices: QuickPriceRow[]
}