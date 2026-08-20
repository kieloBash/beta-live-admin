// app/(protected)/admin/catalog/[categoryId]/page.tsx

"use client"

import { use } from "react"
import Link from "next/link"
import { useCategory } from "@/features/categories"
import { CategoryForm } from "@/features/categories/components/category-form"
import { QuickPriceForm } from "@/features/categories/components/quick-price-form"
import { QuickPriceList } from "@/features/categories/components/quick-price-list"
import { ChevronLeftIcon } from "lucide-react"

type Props = {
    params: Promise<{ categoryId: string }>
}

export default function EditCategoryPage({ params }: Props) {
    const { categoryId } = use(params)
    const { data: category, isLoading, error } = useCategory(categoryId)

    if (isLoading) {
        return (
            <div className="px-6 py-10 max-w-xl mx-auto">
                <p className="text-sm text-muted-foreground">Loading…</p>
            </div>
        )
    }

    if (error || !category) {
        return (
            <div className="px-6 py-10 max-w-xl mx-auto">
                <p className="text-sm text-destructive">Category not found.</p>
            </div>
        )
    }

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
                <h1 className="text-2xl font-semibold text-foreground font-heading">{category.name}</h1>
            </div>

            <CategoryForm mode="edit" category={category} />

            <div className="border-t border-border my-10" />

            <div className="mb-4">
                <h2 className="text-base font-semibold text-foreground font-heading">Quick prices</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Preset prices sellers can pick quickly during a live.
                </p>
            </div>

            <div className="mb-4">
                <QuickPriceList
                    categoryId={categoryId}
                    quickPrices={category.quickPrices}
                />
            </div>

            <QuickPriceForm categoryId={categoryId} />

        </div>
    )
}