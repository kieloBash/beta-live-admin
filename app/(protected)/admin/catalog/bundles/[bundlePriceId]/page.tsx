// app/(protected)/admin/catalog/bundles/[bundlePriceId]/page.tsx

"use client"

import { useBundlePrices } from "@/features/bundle-prices"
import { BundlePriceForm } from "@/features/bundle-prices/components/bundle-price-form"
import { ChevronLeftIcon } from "lucide-react"
import Link from "next/link"
import { use } from "react"

type Props = {
    params: Promise<{ bundlePriceId: string }>
}

export default function EditBundlePricePage({ params }: Props) {
    const { bundlePriceId } = use(params)
    const { data: bundles, isLoading, error } = useBundlePrices()

    const bundle = bundles?.find((b) => b.id === bundlePriceId)

    if (isLoading) {
        return (
            <div className="px-6 py-10 max-w-xl mx-auto">
                <p className="text-sm text-muted-foreground">Loading…</p>
            </div>
        )
    }

    if (error || !bundle) {
        return (
            <div className="px-6 py-10 max-w-xl mx-auto">
                <p className="text-sm text-destructive">Bundle not found.</p>
            </div>
        )
    }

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
                <h1 className="text-2xl font-semibold text-foreground font-heading">{bundle.label}</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Bundle total: ₱{Number(bundle.bundleTotal).toLocaleString("en-PH")}
                </p>
            </div>

            <BundlePriceForm mode="edit" bundle={bundle} />

        </div>
    )
}