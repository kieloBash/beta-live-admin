// app/(protected)/admin/catalog/bundles/new/page.tsx

"use client"

import Link from "next/link"
import { BundlePriceForm } from "@/features/bundle-prices/components/bundle-price-form"
import { ChevronLeftIcon } from "lucide-react"

export default function NewBundlePricePage() {
    return (
        <div className="px-6 py-10 max-w-xl mx-auto">

            <Link
                href="/admin/catalog/bundles"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
                <ChevronLeftIcon className="w-4 h-4" />
                Back to bundles
            </Link>

            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-foreground font-heading">New bundle</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Define a multi-item bundle with a discounted total and PF discount.
                </p>
            </div>

            <BundlePriceForm mode="create" />

        </div>
    )
}