// features/bundle-prices/components/bundle-price-list.tsx

"use client"

import { Button } from "@/components/ui/button"
import type { BundlePriceRow } from "@/features/bundle-prices"
import { useDeleteBundlePrice } from "@/features/bundle-prices"
import Link from "next/link"

type Props = {
    bundles: BundlePriceRow[]
}

export function BundlePriceList({ bundles }: Props) {
    const deleteMutation = useDeleteBundlePrice()

    if (bundles.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">No bundle prices yet.</p>
        )
    }

    return (
        <div className="border border-border">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-border bg-muted/50">
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Bundle</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Natural total</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Bundle total</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">PF discount</th>
                        <th className="px-4 py-3" />
                    </tr>
                </thead>
                <tbody>
                    {bundles.map((bundle) => {
                        const naturalTotal = bundle.componentPrices.reduce(
                            (sum, p) => sum + Number(p),
                            0
                        )
                        return (
                            <tr
                                key={bundle.id}
                                className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                            >
                                <td className="px-4 py-3 font-medium text-foreground">{bundle.label}</td>
                                <td className="px-4 py-3 text-muted-foreground">
                                    ₱{naturalTotal.toLocaleString("en-PH")}
                                </td>
                                <td className="px-4 py-3 text-foreground">
                                    ₱{Number(bundle.bundleTotal).toLocaleString("en-PH")}
                                </td>
                                <td className="px-4 py-3 text-muted-foreground">
                                    ₱{Number(bundle.pfDiscount).toLocaleString("en-PH")}
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button render={
                                            <Link href={`/admin/catalog/bundles/${bundle.id}`}>Edit</Link>
                                        } variant="ghost" size="sm">
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive hover:text-destructive"
                                            disabled={deleteMutation.isPending}
                                            onClick={() => deleteMutation.mutate(bundle.id)}
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}