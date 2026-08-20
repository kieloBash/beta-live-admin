// app/(protected)/admin/catalog/bundles/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { useBundlePrices } from "@/features/bundle-prices"
import { BundlePriceList } from "@/features/bundle-prices/components/bundle-price-list"
import { ChevronLeftIcon, PlusIcon } from "lucide-react"
import Link from "next/link"

export default function BundlePricesPage() {
    const { data: bundles, isLoading, error } = useBundlePrices()

    return (
        <div className="px-6 py-10 max-w-5xl mx-auto">

            <Link
                href="/admin/catalog"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
                <ChevronLeftIcon className="w-4 h-4" />
                Back to catalog
            </Link>

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">Bundle prices</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Preset multi-item bundles with a discounted total.
                    </p>
                </div>
                <Button render={
                    <Link href="/admin/catalog/bundles/new">
                        <PlusIcon className="w-4 h-4 mr-1" />
                        New bundle
                    </Link>
                }>
                </Button>
            </div>

            {isLoading && (
                <p className="text-sm text-muted-foreground">Loading bundles…</p>
            )}

            {error && (
                <p className="text-sm text-destructive">Failed to load bundle prices.</p>
            )}

            {bundles && <BundlePriceList bundles={bundles} />}

        </div>
    )
}