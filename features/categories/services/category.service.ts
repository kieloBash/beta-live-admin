// features/categories/services/category.service.ts

import prisma from "@/lib/prisma"
import type {
    CreateCategoryInput,
    UpdateCategoryInput,
    AddQuickPriceInput,
    UpdateQuickPriceInput,
} from "@/features/categories/schemas/categories.schema"

const CATEGORY_SELECT = {
    id: true,
    name: true,
    createdAt: true,
    updatedAt: true,
} as const

const QUICK_PRICE_SELECT = {
    id: true,
    categoryId: true,
    price: true,
    createdAt: true,
} as const

export async function getCategories() {
    return prisma.category.findMany({
        select: {
            ...CATEGORY_SELECT,
            quickPrices: {
                select: QUICK_PRICE_SELECT,
                orderBy: { price: "asc" },
            },
        },
        orderBy: { name: "asc" },
    })
}

export async function getCategoryById(id: string) {
    const category = await prisma.category.findUnique({
        where: { id },
        select: {
            ...CATEGORY_SELECT,
            quickPrices: {
                select: QUICK_PRICE_SELECT,
                orderBy: { price: "asc" },
            },
        },
    })

    if (!category) throw new Error("Category not found")
    return category
}

export async function createCategory(input: CreateCategoryInput) {
    const existing = await prisma.category.findUnique({
        where: { name: input.name },
    })
    if (existing) throw new Error("A category with this name already exists")

    return prisma.category.create({
        data: { name: input.name },
        select: CATEGORY_SELECT,
    })
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
    const existing = await prisma.category.findUnique({ where: { id } })
    if (!existing) throw new Error("Category not found")

    const conflict = await prisma.category.findFirst({
        where: { name: input.name, NOT: { id } },
    })
    if (conflict) throw new Error("A category with this name already exists")

    return prisma.category.update({
        where: { id },
        data: { name: input.name },
        select: CATEGORY_SELECT,
    })
}

export async function deleteCategory(id: string) {
    const existing = await prisma.category.findUnique({ where: { id } })
    if (!existing) throw new Error("Category not found")

    await prisma.category.delete({ where: { id } })
}

export async function addQuickPrice(
    categoryId: string,
    input: AddQuickPriceInput
) {
    const category = await prisma.category.findUnique({ where: { id: categoryId } })
    if (!category) throw new Error("Category not found")

    return prisma.quickPrice.create({
        data: {
            categoryId,
            price: input.price,
        },
        select: QUICK_PRICE_SELECT,
    })
}

export async function updateQuickPrice(
    categoryId: string,
    priceId: string,
    input: UpdateQuickPriceInput
) {
    const existing = await prisma.quickPrice.findFirst({
        where: { id: priceId, categoryId },
    })
    if (!existing) throw new Error("Quick price not found")

    return prisma.quickPrice.update({
        where: { id: priceId },
        data: { price: input.price },
        select: QUICK_PRICE_SELECT,
    })
}

export async function deleteQuickPrice(categoryId: string, priceId: string) {
    const existing = await prisma.quickPrice.findFirst({
        where: { id: priceId, categoryId },
    })
    if (!existing) throw new Error("Quick price not found")

    await prisma.quickPrice.delete({ where: { id: priceId } })
}