// features/sales/components/copy-message-button.tsx

"use client"

import { Button } from "@/components/ui/button"
import type { SaleRow } from "@/features/sales"
import { useSettings } from "@/features/settings"
import { renderCopyMessage } from "@/lib/copy-message"
import { CheckIcon, ClipboardCopyIcon } from "lucide-react"
import { useState } from "react"

type Props = {
    sale: SaleRow
}

export function CopyMessageButton({ sale }: Props) {
    const { data: settings } = useSettings()
    const [copied, setCopied] = useState(false)

    async function handleCopy() {
        const template = settings?.copy_message_template ?? ""
        const message = renderCopyMessage(template, sale)

        try {
            await navigator.clipboard.writeText(message)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            // Fallback for browsers that don't support clipboard API
            const textarea = document.createElement("textarea")
            textarea.value = message
            document.body.appendChild(textarea)
            textarea.select()
            document.execCommand("copy")
            document.body.removeChild(textarea)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        }
    }

    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="gap-1.5"
        >
            {copied ? (
                <>
                    <CheckIcon className="w-3.5 h-3.5 text-green-600" />
                    <span className="text-green-600">Copied!</span>
                </>
            ) : (
                <>
                    <ClipboardCopyIcon className="w-3.5 h-3.5" />
                    Copy message
                </>
            )}
        </Button>
    )
}