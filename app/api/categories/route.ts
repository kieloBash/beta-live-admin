// app/api/categories/route.ts

import { Role } from "@/app/generated/prisma/enums"
import { createCategorySchema } from "@/features/categories"
import { createCategory, getCategories } from "@/features/categories/services/category.service"

import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER, Role.ASSISTANT_OWNER])
        const categories = await getCategories()
        return NextResponse.json({ data: categories }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        console.error("CATEGORIES GET ERROR:", error) // add this
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])

        const body = await request.json()
        const parsed = createCategorySchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const category = await createCategory(parsed.data)
        return NextResponse.json({ data: category }, { status: 201 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}