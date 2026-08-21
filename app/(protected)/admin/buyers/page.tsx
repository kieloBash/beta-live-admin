// app/(protected)/admin/buyers/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useBuyers } from "@/features/buyers"
import { DuplicateCleanupDialog } from "@/features/buyers/components/duplicate-cleanup-dialog"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import api from "@/lib/axios"
import { MergeIcon, ShieldOffIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

type DuplicateCluster = { id: string; name: string; saleCount: number }[]

export default function AdminBuyersPage() {
    const [search, setSearch] = useState("")
    const debouncedSearch = useDebouncedValue(search, 300)

    const { data: buyers, isLoading } = useBuyers({ search: debouncedSearch || undefined })

    const [showDuplicates, setShowDuplicates] = useState(false)
    const [duplicateClusters, setDuplicateClusters] = useState<DuplicateCluster[]>([])
    const [loadingDuplicates, setLoadingDuplicates] = useState(false)

    async function handleFindDuplicates() {
        setLoadingDuplicates(true)
        try {
            const { data } = await api.get<{ data: DuplicateCluster[] }>("/buyers/duplicates")
            setDuplicateClusters(data.data)
            setShowDuplicates(true)
        } catch {
            // silent fail — dialog won't open
        } finally {
            setLoadingDuplicates(false)
        }
    }

    return (
        <div className="px-6 py-10 max-w-4xl mx-auto">

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">Buyers</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        All customers across all live sessions.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href="/admin/buyers/frequency">
                        <Button variant="outline">
                            Frequency report
                        </Button>
                    </Link>
                    <Button
                        variant="outline"
                        onClick={handleFindDuplicates}
                        disabled={loadingDuplicates}
                    >
                        <MergeIcon className="w-4 h-4 mr-1.5" />
                        {loadingDuplicates ? "Scanning…" : "Find duplicates"}
                    </Button>
                </div>
            </div>

            <Input
                placeholder="Search buyers…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-sm mb-4"
            />

            {isLoading && (
                <p className="text-sm text-muted-foreground">Loading buyers…</p>
            )}

            {!isLoading && buyers?.length === 0 && (
                <div className="border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                    No buyers found.
                </div>
            )}

            <div className="border border-border">
                {buyers?.map((buyer, i) => (
                    <Link
                        key={buyer.id}
                        href={`/admin/buyers/${buyer.id}`}
                        className={`flex items-center justify-between px-4 py-3 hover:bg-muted/20 transition-colors ${i !== buyers.length - 1 ? "border-b border-border" : ""
                            }`}
                    >
                        <div>
                            <div className="flex items-center gap-2">
                                <p className="text-sm font-medium text-foreground">{buyer.name}</p>
                                {buyer.isBlocked && (
                                    <span className="inline-flex items-center gap-0.5 text-xs text-destructive border border-destructive/30 px-1.5 py-0.5">
                                        <ShieldOffIcon className="w-2.5 h-2.5" />
                                        Blocked
                                    </span>
                                )}
                            </div>
                            {buyer.tagAssignments && buyer.tagAssignments.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {buyer.tagAssignments.map((a) => (
                                        <span
                                            key={a.id}
                                            className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary border border-primary/20"
                                        >
                                            {a.tag.name}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {new Date(buyer.createdAt).toLocaleDateString("en-PH")}
                        </p>
                    </Link>
                ))}
            </div>

            <DuplicateCleanupDialog
                open={showDuplicates}
                clusters={duplicateClusters}
                onClose={() => setShowDuplicates(false)}
            />
        </div>
    )
}