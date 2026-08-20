// features/sales/components/freebie-counter.tsx

"use client"

import { useUpdateSale } from "@/features/sales"
import type { SaleRow } from "@/features/sales"
import { Button } from "@/components/ui/button"
import { GiftIcon, MinusIcon, PlusIcon } from "lucide-react"

type Props = {
    sale: SaleRow
}

export function FreebieCounter({ sale }: Props) {
    const mutation = useUpdateSale(sale.id)

    function adjustBonus(delta: number) {
        const next = Math.max(0, sale.manualFreebieBonus + delta)
        mutation.mutate({ manualFreebieBonus: next })
    }

    return (
        <div className="flex items-center gap-3 px-3 py-2 border border-border bg-muted/30">
            <GiftIcon className="w-4 h-4 text-muted-foreground" />
            <div className="flex-1">
                <p className="text-xs text-muted-foreground">Freebies</p>
                <p className="text-sm font-semibold text-foreground">
                    {sale.freebieCount} total
                    {sale.manualFreebieBonus > 0 && (
                        <span className="text-xs text-muted-foreground font-normal ml-1">
                            (auto: {sale.freebieCount - sale.manualFreebieBonus} + bonus:{" "}
                            {sale.manualFreebieBonus})
                        </span>
                    )}
                </p>
            </div>
            <div className="flex items-center gap-1">
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    disabled={sale.manualFreebieBonus === 0 || mutation.isPending}
                    onClick={() => adjustBonus(-1)}
                >
                    <MinusIcon className="w-3 h-3" />
                </Button>
                <span className="text-sm w-6 text-center font-medium">
                    +{sale.manualFreebieBonus}
                </span>
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    disabled={mutation.isPending}
                    onClick={() => adjustBonus(1)}
                >
                    <PlusIcon className="w-3 h-3" />
                </Button>
            </div>
        </div>
    )
}