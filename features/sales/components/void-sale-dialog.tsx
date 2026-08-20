// features/sales/components/void-sale-dialog.tsx

"use client"

import { useVoidSale } from "@/features/sales"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

type Props = {
    saleId: string
    buyerName: string
    open: boolean
    onClose: () => void
}

export function VoidSaleDialog({ saleId, buyerName, open, onClose }: Props) {
    const mutation = useVoidSale()

    function handleVoid() {
        mutation.mutate(saleId, { onSuccess: onClose })
    }

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>Void transaction</DialogTitle>
                    <DialogDescription>
                        This will void {buyerName}&apos;s transaction and reset all items
                        to Pending. This cannot be undone.
                    </DialogDescription>
                </DialogHeader>

                {mutation.error && (
                    <p className="text-sm text-destructive">
                        {mutation.error instanceof Error
                            ? mutation.error.message
                            : "Something went wrong"}
                    </p>
                )}

                <div className="flex gap-2 pt-2">
                    <Button
                        variant="destructive"
                        onClick={handleVoid}
                        disabled={mutation.isPending}
                        className="flex-1"
                    >
                        {mutation.isPending ? "Voiding…" : "Void transaction"}
                    </Button>
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={mutation.isPending}
                        className="flex-1"
                    >
                        Cancel
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}