// features/buyers/components/duplicate-cleanup-dialog.tsx

"use client"

import { useState } from "react"
import api from "@/lib/axios"
import { useQueryClient } from "@tanstack/react-query"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { MergeIcon, Trash2Icon, CheckIcon } from "lucide-react"
import axios from "axios"

type DuplicateCluster = {
    id: string
    name: string
    saleCount: number
}[]

type Props = {
    open: boolean
    clusters: DuplicateCluster[]
    onClose: () => void
}

export function DuplicateCleanupDialog({ open, clusters, onClose }: Props) {
    const queryClient = useQueryClient()
    const [merging, setMerging] = useState<string | null>(null)
    const [merged, setMerged] = useState<Set<string>>(new Set())
    const [error, setError] = useState<string | null>(null)

    async function handleMerge(keepBuyerId: string, deleteId: string) {
        setMerging(deleteId)
        setError(null)
        try {
            await api.delete("/buyers/duplicates", { data: { keepBuyerId, deleteId } })
            setMerged((prev) => new Set([...prev, deleteId]))
            queryClient.invalidateQueries({ queryKey: ["buyers"] })
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.error ?? "Something went wrong")
            } else {
                setError("Something went wrong")
            }
        } finally {
            setMerging(null)
        }
    }

    const remainingClusters = clusters.filter(
        (cluster) => cluster.filter((b) => !merged.has(b.id)).length > 1
    )

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Duplicate Buyer Cleanup</DialogTitle>
                    <DialogDescription>
                        These buyers have similar names and may be duplicates. Choose which to keep — the others will be merged into it (their sales and tags transfer across).
                    </DialogDescription>
                </DialogHeader>

                {error && (
                    <div className="px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                        {error}
                    </div>
                )}

                {remainingClusters.length === 0 && (
                    <div className="py-8 text-center text-sm text-muted-foreground">
                        ✅ No duplicate buyers found.
                    </div>
                )}

                <div className="space-y-6">
                    {remainingClusters.map((cluster, clusterIdx) => {
                        const active = cluster.filter((b) => !merged.has(b.id))
                        // Auto-pick the buyer with most sales as the suggested keep
                        const suggested = [...active].sort((a, b) => b.saleCount - a.saleCount)[0]

                        return (
                            <div key={clusterIdx} className="border border-border p-4">
                                <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading mb-3">
                                    Group {clusterIdx + 1} — {active.length} similar buyers
                                </p>
                                <div className="space-y-2">
                                    {active.map((buyer) => {
                                        const isKeep = buyer.id === suggested.id
                                        const isMerging = merging === buyer.id

                                        return (
                                            <div
                                                key={buyer.id}
                                                className={`flex items-center justify-between px-3 py-2.5 border ${isKeep ? "border-primary bg-primary/5" : "border-border"
                                                    }`}
                                            >
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-medium text-foreground">
                                                            {buyer.name}
                                                        </span>
                                                        {isKeep && (
                                                            <span className="text-xs text-primary border border-primary/30 px-1.5 py-0.5">
                                                                Keep
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground mt-0.5">
                                                        {buyer.saleCount} sale{buyer.saleCount !== 1 ? "s" : ""}
                                                    </p>
                                                </div>

                                                {!isKeep && (
                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            disabled={isMerging || !!merging}
                                                            onClick={() => handleMerge(suggested.id, buyer.id)}
                                                        >
                                                            {isMerging ? (
                                                                "Merging…"
                                                            ) : (
                                                                <>
                                                                    <MergeIcon className="w-3.5 h-3.5 mr-1.5" />
                                                                    Merge into {suggested.name}
                                                                </>
                                                            )}
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="text-muted-foreground hover:text-destructive"
                                                            disabled={buyer.saleCount > 0 || isMerging || !!merging}
                                                            title={buyer.saleCount > 0 ? "Cannot delete — buyer has sales" : "Delete buyer"}
                                                            onClick={() => handleMerge(suggested.id, buyer.id)}
                                                        >
                                                            <Trash2Icon className="w-3.5 h-3.5" />
                                                        </Button>
                                                    </div>
                                                )}

                                                {isKeep && (
                                                    <CheckIcon className="w-4 h-4 text-primary" />
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )
                    })}
                </div>

                <div className="flex justify-end pt-2">
                    <Button variant="outline" onClick={onClose}>
                        Done
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}