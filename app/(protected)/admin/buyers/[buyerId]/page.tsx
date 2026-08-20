// app/(protected)/admin/buyers/[buyerId]/page.tsx

"use client"

import { use } from "react"
import Link from "next/link"
import { useBuyer, useAssignTag, useRemoveTag } from "@/features/buyers"
import { useBuyerTags } from "@/features/buyer-tags"
import { BuyerForm } from "@/features/buyers/components/buyer-form"
import { BuyerTagBadge } from "@/features/buyers/components/buyer-tag-badge"
import { ChevronLeftIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useState } from "react"

type Props = {
    params: Promise<{ buyerId: string }>
}

export default function BuyerProfilePage({ params }: Props) {
    const { buyerId } = use(params)
    const { data: buyer, isLoading, error } = useBuyer(buyerId)
    const { data: allTags } = useBuyerTags()
    const assignMutation = useAssignTag(buyerId)
    const removeMutation = useRemoveTag(buyerId)
    const [selectedTagId, setSelectedTagId] = useState("")

    if (isLoading) {
        return (
            <div className="px-6 py-10 max-w-xl mx-auto">
                <p className="text-sm text-muted-foreground">Loading…</p>
            </div>
        )
    }

    if (error || !buyer) {
        return (
            <div className="px-6 py-10 max-w-xl mx-auto">
                <p className="text-sm text-destructive">Buyer not found.</p>
            </div>
        )
    }

    const assignedTagIds = new Set(buyer.tagAssignments.map((a) => a.tag.id))
    const availableTags = allTags?.filter((t) => !assignedTagIds.has(t.id)) ?? []

    function handleAssignTag() {
        if (!selectedTagId) return
        assignMutation.mutate(
            { tagId: selectedTagId },
            { onSuccess: () => setSelectedTagId("") }
        )
    }

    return (
        <div className="px-6 py-10 max-w-xl mx-auto">

            <Link
                href="/admin/buyers"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
                <ChevronLeftIcon className="w-4 h-4" />
                Back to buyers
            </Link>

            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-foreground font-heading">{buyer.name}</h1>
                <p className="text-xs text-muted-foreground mt-1">
                    Added {new Date(buyer.createdAt).toLocaleDateString("en-PH")}
                </p>
            </div>

            {/* Edit name */}
            <BuyerForm buyer={buyer} />

            <div className="border-t border-border my-10" />

            {/* Tags */}
            <div className="mb-4">
                <h2 className="text-base font-semibold text-foreground font-heading">Tags</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Classify this buyer with reusable labels.
                </p>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
                {buyer.tagAssignments.length === 0 && (
                    <p className="text-sm text-muted-foreground">No tags assigned.</p>
                )}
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
                                <SelectItem key={tag.id} value={tag.id}>
                                    {tag.name}
                                </SelectItem>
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

            {/* Transaction history placeholder */}
            <div className="mb-4">
                <h2 className="text-base font-semibold text-foreground font-heading">
                    Transaction history
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Full purchase history will be available once sales are recorded.
                </p>
            </div>

            <div className="border border-border border-dashed px-6 py-10 text-center text-muted-foreground text-sm">
                No transactions yet.
            </div>

        </div>
    )
}