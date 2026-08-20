// features/buyers/components/buyer-search-input.tsx

"use client"

import { useState, useRef, useEffect } from "react"
import { useSearchBuyers, useSimilarBuyers, useCreateBuyer } from "@/features/buyers"
import type { BuyerWithTags, SimilarBuyer } from "@/features/buyers"
import { DuplicateWarningDialog } from "./duplicate-warning-dialog"
import { Input } from "@/components/ui/input"
import { PlusIcon } from "lucide-react"

type Props = {
    onSelect: (buyer: BuyerWithTags) => void
    placeholder?: string
    disabled?: boolean
}

export function BuyerSearchInput({
    onSelect,
    placeholder = "Search buyer by name…",
    disabled,
}: Props) {
    const [query, setQuery] = useState("")
    const [open, setOpen] = useState(false)
    const [showDuplicateWarning, setShowDuplicateWarning] = useState(false)
    const [pendingName, setPendingName] = useState("")
    const containerRef = useRef<HTMLDivElement>(null)

    const { data: results, isFetching } = useSearchBuyers(query)
    const { data: similarBuyers = [] } = useSimilarBuyers(pendingName)
    const createMutation = useCreateBuyer()

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    function handleSelect(buyer: BuyerWithTags) {
        setQuery("")
        setOpen(false)
        onSelect(buyer)
    }

    function handleCreateNew() {
        const name = query.trim()
        if (!name) return
        setPendingName(name)

        // Check for similar buyers first
        if (similarBuyers.length > 0) {
            setShowDuplicateWarning(true)
        } else {
            confirmCreate(name)
        }
    }

    function handleInputKeyDown(e: React.KeyboardEvent) {
        if (e.key === "Enter" && query.trim() && (!results || results.length === 0)) {
            e.preventDefault()
            handleCreateNew()
        }
    }

    function confirmCreate(name: string) {
        createMutation.mutate(
            { name },
            {
                onSuccess: (buyer) => {
                    setQuery("")
                    setOpen(false)
                    setShowDuplicateWarning(false)
                    setPendingName("")
                    onSelect(buyer as unknown as BuyerWithTags)
                },
            }
        )
    }

    function handleSelectExisting(buyer: SimilarBuyer) {
        setShowDuplicateWarning(false)
        setQuery("")
        setOpen(false)
        // Fetch full buyer with tags — use result from search if available
        const found = results?.find((r) => r.id === buyer.id)
        if (found) {
            onSelect(found)
        }
    }

    const showCreateOption =
        query.trim().length > 0 &&
        !results?.some((r) => r.name.toLowerCase() === query.toLowerCase())

    return (
        <div ref={containerRef} className="relative">
            <Input
                value={query}
                onChange={(e) => {
                    setQuery(e.target.value)
                    setOpen(true)
                }}
                onFocus={() => query && setOpen(true)}
                onKeyDown={handleInputKeyDown}
                placeholder={placeholder}
                disabled={disabled || createMutation.isPending}
                autoComplete="off"
            />

            {open && query.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-card border border-border shadow-md">
                    {isFetching && (
                        <p className="px-3 py-2 text-sm text-muted-foreground">Searching…</p>
                    )}

                    {!isFetching && results?.map((buyer) => (
                        <button
                            key={buyer.id}
                            type="button"
                            className="w-full text-left px-3 py-2 text-sm hover:bg-muted/50 transition-colors"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => handleSelect(buyer)}
                        >
                            {buyer.name}
                            {buyer.tagAssignments?.length > 0 && (
                                <span className="ml-2 text-xs text-muted-foreground">
                                    {buyer.tagAssignments.map((a) => a.tag.name).join(", ")}
                                </span>
                            )}
                        </button>
                    ))}

                    {!isFetching && results?.length === 0 && !showCreateOption && (
                        <p className="px-3 py-2 text-sm text-muted-foreground">No buyers found.</p>
                    )}

                    {showCreateOption && (
                        <button
                            type="button"
                            className="w-full text-left px-3 py-2 text-sm text-primary hover:bg-muted/50 transition-colors flex items-center gap-1.5 border-t border-border"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={handleCreateNew}
                        >
                            <PlusIcon className="w-3.5 h-3.5" />
                            Create &quot;{query.trim()}&quot;
                        </button>
                    )}
                </div>
            )}

            <DuplicateWarningDialog
                open={showDuplicateWarning}
                name={pendingName}
                similarBuyers={similarBuyers}
                onSelectExisting={handleSelectExisting}
                onCreateNew={() => confirmCreate(pendingName)}
                onCancel={() => {
                    setShowDuplicateWarning(false)
                    setPendingName("")
                }}
            />
        </div>
    )
}