// features/buyers/components/buyer-search-input.tsx

"use client"

import { Input } from "@/components/ui/input"
import type { BuyerWithTags, SimilarBuyer } from "@/features/buyers"
import { useCreateBuyer, useSearchBuyers } from "@/features/buyers"
import { findSimilarBuyers } from "@/features/buyers/services/buyers.service"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { PlusIcon, ShieldOffIcon } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { DuplicateWarningDialog } from "./duplicate-warning-dialog"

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
    const [similarBuyers, setSimilarBuyers] = useState<SimilarBuyer[]>([])
    const [isCheckingSimilarity, setIsCheckingSimilarity] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)

    // Debounce the search query — only search after user stops typing
    const debouncedQuery = useDebouncedValue(query, 350)

    const { data: results, isFetching } = useSearchBuyers(debouncedQuery)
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

    // Only show create option when debounced query matches current query
    // (i.e. user has stopped typing) and there's no exact match
    const showCreateOption =
        debouncedQuery.trim().length >= 2 &&
        debouncedQuery === query &&
        !isFetching &&
        !results?.some((r) => r.name.toLowerCase() === debouncedQuery.trim().toLowerCase())

    const handleCreateNew = useCallback(async () => {
        const name = debouncedQuery.trim()
        if (!name || name.length < 2) return

        setIsCheckingSimilarity(true)
        try {
            const similar = await findSimilarBuyers(name)
            setSimilarBuyers(similar)

            if (similar.length > 0) {
                setPendingName(name)
                setShowDuplicateWarning(true)
            } else {
                // No similar buyers — create immediately
                confirmCreate(name)
            }
        } catch {
            confirmCreate(name)
        } finally {
            setIsCheckingSimilarity(false)
        }
    }, [debouncedQuery])

    function confirmCreate(name: string) {
        createMutation.mutate(
            { name },
            {
                onSuccess: (buyer) => {
                    setQuery("")
                    setOpen(false)
                    setShowDuplicateWarning(false)
                    setPendingName("")
                    setSimilarBuyers([])
                    onSelect(buyer as unknown as BuyerWithTags)
                },
            }
        )
    }

    function handleSelectExisting(buyer: SimilarBuyer) {
        setShowDuplicateWarning(false)
        setQuery("")
        setOpen(false)
        setSimilarBuyers([])
        // Find full buyer from search results if available
        const found = results?.find((r) => r.id === buyer.id)
        if (found) {
            onSelect(found)
        } else {
            // Fallback: treat as a partial BuyerWithTags
            onSelect({
                id: buyer.id,
                name: buyer.name,
                isBlocked: false,
                tagAssignments: [],
                createdAt: "",
                updatedAt: "",
            })
        }
    }

    function handleKeyDown(e: React.KeyboardEvent) {
        // Only allow creating on Enter when debounced query is ready and
        // create option is visible — prevents partial keystroke saves
        if (e.key === "Enter" && showCreateOption) {
            e.preventDefault()
            handleCreateNew()
        }
        if (e.key === "Escape") {
            setOpen(false)
        }
    }

    const isPending = createMutation.isPending || isCheckingSimilarity

    return (
        <div ref={containerRef} className="relative">
            <Input
                value={query}
                onChange={(e) => {
                    setQuery(e.target.value)
                    setOpen(true)
                }}
                onFocus={() => {
                    if (query) setOpen(true)
                }}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                disabled={disabled || isPending}
                autoComplete="off"
            />

            {open && query.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-card border border-border shadow-md max-h-64 overflow-y-auto">

                    {/* Loading state — show when fetching OR when query hasn't debounced yet */}
                    {(isFetching || debouncedQuery !== query) && (
                        <p className="px-3 py-2 text-sm text-muted-foreground">Searching…</p>
                    )}

                    {/* Results — only show when debounced query matches typed query */}
                    {!isFetching && debouncedQuery === query && results?.map((buyer) => (
                        <button
                            key={buyer.id}
                            type="button"
                            className="w-full text-left px-3 py-2.5 hover:bg-muted/50 transition-colors border-b border-border last:border-0"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => handleSelect(buyer)}
                        >
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-foreground">
                                    {buyer.name}
                                </span>
                                {buyer.isBlocked && (
                                    <span className="inline-flex items-center gap-0.5 text-xs text-destructive border border-destructive/30 px-1 py-0.5">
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
                        </button>
                    ))}

                    {/* No results message */}
                    {!isFetching && debouncedQuery === query && results?.length === 0 && !showCreateOption && (
                        <p className="px-3 py-2 text-sm text-muted-foreground">No buyers found.</p>
                    )}

                    {/* Create option — only shown after debounce settles and no exact match */}
                    {showCreateOption && (
                        <button
                            type="button"
                            className="w-full text-left px-3 py-2.5 text-sm text-primary hover:bg-muted/50 transition-colors flex items-center gap-1.5 border-t border-border"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={handleCreateNew}
                            disabled={isPending}
                        >
                            <PlusIcon className="w-3.5 h-3.5" />
                            {isCheckingSimilarity
                                ? "Checking for duplicates…"
                                : `Create "${debouncedQuery.trim()}"`}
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
                    setSimilarBuyers([])
                }}
            />
        </div>
    )
}