// app/(protected)/admin/buyers/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useBuyers, useSearchBuyers } from "@/features/buyers"
import { BuyerTagBadge } from "@/features/buyers/components/buyer-tag-badge"
import Link from "next/link"
import { useState } from "react"

export default function BuyersPage() {
    const [search, setSearch] = useState("")
    const { data: allBuyers, isLoading: loadingAll } = useBuyers()
    const { data: searchResults, isFetching: searching } = useSearchBuyers(search)

    const buyers = search.length > 0 ? searchResults : allBuyers
    const isLoading = search.length > 0 ? searching : loadingAll

    return (
        <div className="px-6 py-10 max-w-5xl mx-auto">

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">Buyers</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        All customers who have purchased during live sessions.
                    </p>
                </div>
                <Button render={
                    <Link href="/admin/buyer-tags">Manage tags</Link>
                } variant="outline">
                </Button>
            </div>

            <div className="mb-4">
                <Input
                    placeholder="Search buyers by name…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="max-w-sm"
                />
            </div>

            {isLoading && (
                <p className="text-sm text-muted-foreground">Loading buyers…</p>
            )}

            {buyers && (
                <div className="border border-border">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border bg-muted/50">
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Name</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Tags</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Added</th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody>
                            {buyers.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                                        No buyers found.
                                    </td>
                                </tr>
                            )}
                            {buyers.map((buyer) => (
                                <tr
                                    key={buyer.id}
                                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                                >
                                    <td className="px-4 py-3 font-medium text-foreground">{buyer.name}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap gap-1">
                                            {buyer.tagAssignments?.length === 0 && (
                                                <span className="text-muted-foreground">—</span>
                                            )}
                                            {buyer.tagAssignments?.map((a) => (
                                                <BuyerTagBadge key={a.id} tag={a.tag} />
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {new Date(buyer.createdAt).toLocaleDateString("en-PH")}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button render={
                                            <Link href={`/admin/buyers/${buyer.id}`}>View</Link>
                                        } variant="ghost" size="sm">
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    )
}