// features/buyers/components/buyer-tag-badge.tsx

import type { BuyerTagRow } from "@/features/buyer-tags"

type Props = {
    tag: BuyerTagRow
    onRemove?: (tagId: string) => void
    disabled?: boolean
}

export function BuyerTagBadge({ tag, onRemove, disabled }: Props) {
    return (
        <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 bg-primary/10 text-primary border border-primary/20">
            {tag.name}
            {onRemove && (
                <button
                    type="button"
                    onClick={() => onRemove(tag.id)}
                    disabled={disabled}
                    className="ml-0.5 hover:text-destructive disabled:opacity-50"
                    aria-label={`Remove tag ${tag.name}`}
                >
                    ×
                </button>
            )}
        </span>
    )
}