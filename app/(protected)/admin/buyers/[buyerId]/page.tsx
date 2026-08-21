// app/(protected)/admin/buyers/[buyerId]/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useBuyerTags } from "@/features/buyer-tags"
import { useAssignTag, useBuyer, useRemoveTag } from "@/features/buyers"
import { BuyerForm } from "@/features/buyers/components/buyer-form"
import { BuyerTagBadge } from "@/features/buyers/components/buyer-tag-badge"
import { useBlockBuyer } from "@/features/buyers/hooks/use-buyers"
import { useBuyerSales } from "@/features/sales"
import { SaleCard } from "@/features/sales/components/sale-card"
import { ChevronLeftIcon, ShieldIcon, ShieldOffIcon } from "lucide-react"
import Link from "next/link"
import { use, useState } from "react"

type Props = {
    params: Promise<{ buyerId: string }>
}

export default function BuyerProfilePage({ params }: Props) {
    const { buyerId } = use(params)
    const { data: buyer, isLoading, error } = useBuyer(buyerId)
    const { data: allTags } = useBuyerTags()
    const { data: sales, isLoading: loadingSales } = useBuyerSales(buyerId)
    const assignMutation = useAssignTag(buyerId)
    const removeMutation = useRemoveTag(buyerId)
    const blockMutation = useBlockBuyer(buyerId)
    const [selectedTagId, setSelectedTagId] = useState("")

    if (isLoading) {
        return <div className="px-6 py-10 max-w-xl mx-auto"><p className="text-sm text-muted-foreground">Loading…</p></div>
    }

    if (error || !buyer) {
        return <div className="px-6 py-10 max-w-xl mx-auto"><p className="text-sm text-destructive">Buyer not found.</p></div>
    }

    const assignedTagIds = new Set(buyer.tagAssignments.map((a) => a.tag.id))
    const availableTags = allTags?.filter((t) => !assignedTagIds.has(t.id)) ?? []

    const totalSpend = sales?.reduce((sum, s) => sum + Number(s.totalAmount), 0) ?? 0
    const totalItems = sales?.reduce((sum, s) => sum + s.saleItems.length, 0) ?? 0

    function handleAssignTag() {
        if (!selectedTagId) return
        assignMutation.mutate({ tagId: selectedTagId }, { onSuccess: () => setSelectedTagId("") })
    }

    return (
        <div className="px-6 py-10 max-w-2xl mx-auto">

            <Link
                href="/admin/buyers"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
                <ChevronLeftIcon className="w-4 h-4" />
                Back to buyers
            </Link>

            <div className="flex items-start justify-between mb-8">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-2xl font-semibold text-foreground font-heading">{buyer.name}</h1>
                        {buyer.isBlocked && (
                            <span className="text-xs font-medium px-2 py-0.5 border border-destructive/30 bg-destructive/10 text-destructive">
                                Blocked
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                        Added {new Date(buyer.createdAt).toLocaleDateString("en-PH")}
                    </p>
                </div>
                <Button
                    variant={buyer.isBlocked ? "outline" : "destructive"}
                    size="sm"
                    disabled={blockMutation.isPending}
                    onClick={() => blockMutation.mutate(buyer.isBlocked ? "unblock" : "block")}
                >
                    {buyer.isBlocked ? (
                        <><ShieldIcon className="w-3.5 h-3.5 mr-1.5" />Unblock</>
                    ) : (
                        <><ShieldOffIcon className="w-3.5 h-3.5 mr-1.5" />Block buyer</>
                    )}
                </Button>
            </div>

            {buyer.isBlocked && (
                <div className="mb-6 px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    This buyer is blocked. Sellers will see a warning when adding items for this buyer.
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-8">
                <div className="border border-border p-4">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">Total spend</p>
                    <p className="text-2xl font-bold text-foreground font-heading mt-1">₱{totalSpend.toLocaleString("en-PH")}</p>
                </div>
                <div className="border border-border p-4">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">Items purchased</p>
                    <p className="text-2xl font-bold text-foreground font-heading mt-1">{totalItems}</p>
                </div>
            </div>

            <BuyerForm buyer={buyer} />

            <div className="border-t border-border my-10" />

            {/* Tags */}
            <div className="mb-4">
                <h2 className="text-base font-semibold text-foreground font-heading">Tags</h2>
                <p className="text-sm text-muted-foreground mt-1">Classify this buyer with reusable labels.</p>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
                {buyer.tagAssignments.length === 0 && <p className="text-sm text-muted-foreground">No tags assigned.</p>}
                {buyer.tagAssignments.map((a) => (
                    <BuyerTagBadge
                        key={a.id}
                        tag={a.tag}
                        onRemove={(tagId) => removeMutation.mutate(tagId)}
                        disabled={removeMutation.isPending}
                    />
                ))}
            </div>

            {availableTags.length > 0 && (
                <div className="flex gap-2">
                    <Select value={selectedTagId} onValueChange={(e) => setSelectedTagId(e!)}>
                        <SelectTrigger className="max-w-xs">
                            <SelectValue placeholder="Add a tag…" />
                        </SelectTrigger>
                        <SelectContent>
                            {availableTags.map((tag) => (
                                <SelectItem key={tag.id} value={tag.id}>{tag.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={!selectedTagId || assignMutation.isPending}
                        onClick={handleAssignTag}
                    >
                        {assignMutation.isPending ? "Adding…" : "Add tag"}
                    </Button>
                </div>
            )}

            <div className="border-t border-border my-10" />

            {/* Transaction history */}
            <div className="mb-4">
                <h2 className="text-base font-semibold text-foreground font-heading">Transaction history</h2>
                <p className="text-sm text-muted-foreground mt-1">All purchases by {buyer.name}.</p>
            </div>

            {loadingSales && <p className="text-sm text-muted-foreground">Loading transactions…</p>}

            {sales?.length === 0 && (
                <div className="border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
                    No transactions yet.
                </div>
            )}

            <div className="space-y-2">
                {sales?.map((sale) => <SaleCard key={sale.id} sale={sale} />)}
            </div>

        </div>
    )
}