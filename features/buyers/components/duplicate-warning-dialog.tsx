// features/buyers/components/duplicate-warning-dialog.tsx

"use client"

import type { SimilarBuyer } from "@/features/buyers"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"

type Props = {
    open: boolean
    name: string
    similarBuyers: SimilarBuyer[]
    onSelectExisting: (buyer: SimilarBuyer) => void
    onCreateNew: () => void
    onCancel: () => void
}

export function DuplicateWarningDialog({
    open,
    name,
    similarBuyers,
    onSelectExisting,
    onCreateNew,
    onCancel,
}: Props) {
    return (
        <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Similar buyers found</DialogTitle>
                    <DialogDescription>
                        These buyers have similar names to &quot;{name}&quot;. Did you mean
                        one of these?
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-2 my-2">
                    {similarBuyers.map((buyer) => (
                        <button
                            key={buyer.id}
                            type="button"
                            onClick={() => onSelectExisting(buyer)}
                            className="w-full text-left px-4 py-3 border border-border hover:bg-muted/50 transition-colors"
                        >
                            <p className="text-sm font-medium text-foreground">{buyer.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                {Math.round(buyer.similarity * 100)}% match
                            </p>
                        </button>
                    ))}
                </div>

                <div className="flex gap-2 pt-2">
                    <Button variant="outline" onClick={onCancel} className="flex-1">
                        Cancel
                    </Button>
                    <Button onClick={onCreateNew} className="flex-1">
                        Create &quot;{name}&quot; anyway
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}