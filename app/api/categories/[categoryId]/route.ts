// app/api/categories/[categoryId]/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { updateCategorySchema } from "@/features/categories"
import {
    deleteCategory,
    getCategoryById,
    updateCategory,
} from "@/features/categories/services/category.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ categoryId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER, Role.ASSISTANT_OWNER])
        const { categoryId } = await params
        const category = await getCategoryById(categoryId)
        return NextResponse.json({ data: category }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Category not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ categoryId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { categoryId } = await params

        const body = await request.json()
        const parsed = updateCategorySchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const category = await updateCategory(categoryId, parsed.data)
        return NextResponse.json({ data: category }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Category not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ categoryId: string }> }
) {
    try {
        await requireRole(request, [Role.ADMIN])
        const { categoryId } = await params
        await deleteCategory(categoryId)
        return NextResponse.json({ data: null }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        const status = message === "Category not found" ? 404 : 500
        return NextResponse.json({ error: message }, { status })
    }
}