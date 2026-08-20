// features/categories/components/quick-price-list.tsx

"use client"

import { useDeleteQuickPrice } from "@/features/categories"
import type { QuickPriceRow } from "@/features/categories"
import { Button } from "@/components/ui/button"
import { Trash2Icon } from "lucide-react"

type Props = {
    categoryId: string
    quickPrices: QuickPriceRow[]
}

export function QuickPriceList({ categoryId, quickPrices }: Props) {
    const deleteMutation = useDeleteQuickPrice(categoryId)

    if (quickPrices.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                No quick prices yet. Add one below.
            </p>
        )
    }

    return (
        <div className="flex flex-wrap gap-2">
            {quickPrices.map((qp) => (
                <div
                    key={qp.id}
                    className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 text-sm"
                >
                    <span className="font-medium text-foreground">
                        ₱{Number(qp.price).toLocaleString("en-PH")}
                    </span>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-4 w-4 text-muted-foreground hover:text-destructive"
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(qp.id)}
                        aria-label={`Remove ₱${qp.price}`}
                    >
                        <Trash2Icon className="h-3 w-3" />
                    </Button>
                </div>
            ))}
        </div>
    )
}