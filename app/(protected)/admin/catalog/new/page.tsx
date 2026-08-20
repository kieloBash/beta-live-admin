// app/(protected)/admin/catalog/new/page.tsx

"use client"

import Link from "next/link"
import { CategoryForm } from "@/features/categories/components/category-form"
import { ChevronLeftIcon } from "lucide-react"

export default function NewCategoryPage() {
    return (
        <div className="px-6 py-10 max-w-xl mx-auto">

            <Link
                href="/admin/catalog"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
                <ChevronLeftIcon className="w-4 h-4" />
                Back to catalog
            </Link>

            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-foreground font-heading">New category</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Create a new item category and add quick price presets.
                </p>
            </div>

            <CategoryForm mode="create" />

        </div>
    )
}