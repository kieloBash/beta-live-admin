// app/(protected)/admin/catalog/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { useCategories, useDeleteCategory } from "@/features/categories"
import { PlusIcon } from "lucide-react"
import Link from "next/link"

export default function CatalogPage() {
    const { data: categories, isLoading, error } = useCategories()
    const deleteMutation = useDeleteCategory()

    console.log(error)
    console.log(categories)

    return (
        <div className="px-6 py-10 max-w-5xl mx-auto">

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">Catalog</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage item categories and their quick prices.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button render={
                        <Link href="/admin/catalog/bundles">Bundle prices</Link>
                    } variant="outline">
                    </Button>
                    <Button render={
                        <Link href="/admin/catalog/new">
                            <PlusIcon className="w-4 h-4 mr-1" />
                            New category
                        </Link>
                    }>
                    </Button>
                </div>
            </div>

            {isLoading && (
                <p className="text-sm text-muted-foreground">Loading categories…</p>
            )}

            {error && (
                <p className="text-sm text-destructive">Failed to load categories.</p>
            )}

            {categories && (
                <div className="border border-border">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border bg-muted/50">
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Category</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Quick prices</th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody>
                            {categories.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                                        No categories yet.
                                    </td>
                                </tr>
                            )}
                            {categories.map((cat) => (
                                <tr
                                    key={cat.id}
                                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                                >
                                    <td className="px-4 py-3 font-medium text-foreground">{cat.name}</td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {cat.quickPrices.length === 0
                                            ? "—"
                                            : cat.quickPrices
                                                .map((qp) => `₱${Number(qp.price).toLocaleString("en-PH")}`)
                                                .join(", ")}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button render={
                                                <Link href={`/admin/catalog/${cat.id}`}>Edit</Link>
                                            } variant="ghost" size="sm">
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-destructive hover:text-destructive"
                                                disabled={deleteMutation.isPending}
                                                onClick={() => deleteMutation.mutate(cat.id)}
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    )
}