// features/items/components/bulk-csv-import.tsx

"use client"

import { useState, useRef } from "react"
import api from "@/lib/axios"
import type { CSVPreviewRow } from "@/app/api/items/bulk-csv/route"
import { Button } from "@/components/ui/button"
import { UploadIcon, DownloadIcon, CheckCircleIcon, XCircleIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const PLATFORM_LABELS: Record<string, string> = {
    SHOPEE: "Shopee",
    TIKTOK: "TikTok",
    FACEBOOK: "Facebook",
    OTHER: "Other",
}

const CSV_TEMPLATE = [
    "buyer_name,category,price,platform,payment_type,discount,notes",
    "Maria Santos,Blazer,299,SHOPEE,COD,0,",
    "Maria Santos,Tweed,199,SHOPEE,PREPAID,50,nice item",
    "Juan dela Cruz,Blouse,99,TIKTOK,COD,0,",
].join("\n")

type PreviewData = {
    preview: CSVPreviewRow[]
    validRows: number
    invalidRows: number
    totalRows: number
}

type Props = {
    shiftClaimId: string
    onImportReady: (rows: CSVPreviewRow[]) => void
}

export function BulkCSVImport({ shiftClaimId, onImportReady }: Props) {
    const [preview, setPreview] = useState<PreviewData | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [dragOver, setDragOver] = useState(false)
    const fileRef = useRef<HTMLInputElement>(null)

    function downloadTemplate() {
        const blob = new Blob([CSV_TEMPLATE], { type: "text/csv" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = "bulk-sales-template.csv"
        a.click()
        URL.revokeObjectURL(url)
    }

    async function processFile(file: File) {
        if (!file.name.endsWith(".csv")) {
            setError("Please upload a .csv file")
            return
        }

        setLoading(true)
        setError(null)
        setPreview(null)

        try {
            const text = await file.text()
            const { data } = await api.post<{ data: PreviewData }>("/items/bulk-csv", {
                csv: text,
                shiftClaimId,
            })
            setPreview(data.data)
        } catch (err) {
            setError("Failed to parse CSV. Check the format and try again.")
        } finally {
            setLoading(false)
        }
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (file) processFile(file)
    }

    function handleDrop(e: React.DragEvent) {
        e.preventDefault()
        setDragOver(false)
        const file = e.dataTransfer.files[0]
        if (file) processFile(file)
    }

    const validRows = preview?.preview.filter((r) => r.error === null) ?? []

    return (
        <div className="space-y-4">

            {/* Actions */}
            <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={downloadTemplate}>
                    <DownloadIcon className="w-3.5 h-3.5 mr-1.5" />
                    Download template
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileRef.current?.click()}
                >
                    <UploadIcon className="w-3.5 h-3.5 mr-1.5" />
                    Upload CSV
                </Button>
                <input
                    ref={fileRef}
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={handleFileChange}
                />
            </div>

            {/* Drop zone */}
            {!preview && (
                <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileRef.current?.click()}
                    className={cn(
                        "border-2 border-dashed rounded-none px-6 py-12 text-center cursor-pointer transition-colors",
                        dragOver
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50 hover:bg-muted/20"
                    )}
                >
                    <UploadIcon className="w-8 h-8 mx-auto mb-3 text-muted-foreground opacity-40" />
                    <p className="text-sm text-muted-foreground">
                        Drop your CSV file here or click to browse
                    </p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                        Download the template above to get the correct format
                    </p>
                </div>
            )}

            {loading && (
                <p className="text-sm text-muted-foreground">Parsing CSV…</p>
            )}

            {error && (
                <div className="px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {error}
                </div>
            )}

            {/* Preview */}
            {preview && (
                <div className="space-y-3">
                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1.5 text-green-600">
                            <CheckCircleIcon className="w-4 h-4" />
                            {preview.validRows} valid
                        </span>
                        {preview.invalidRows > 0 && (
                            <span className="flex items-center gap-1.5 text-destructive">
                                <XCircleIcon className="w-4 h-4" />
                                {preview.invalidRows} errors
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={() => { setPreview(null); if (fileRef.current) fileRef.current.value = "" }}
                            className="text-xs text-muted-foreground hover:text-foreground ml-auto"
                        >
                            Clear
                        </button>
                    </div>

                    {/* Preview table */}
                    <div className="border border-border overflow-x-auto max-h-64 overflow-y-auto">
                        <table className="w-full text-xs">
                            <thead className="sticky top-0 bg-muted/80">
                                <tr className="border-b border-border">
                                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">Row</th>
                                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">Buyer</th>
                                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">Category</th>
                                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">Price</th>
                                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">Platform</th>
                                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">Payment</th>
                                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {preview.preview.map((row) => (
                                    <tr
                                        key={row.rowIndex}
                                        className={cn(
                                            "border-b border-border last:border-0",
                                            row.error ? "bg-destructive/5" : "hover:bg-muted/20"
                                        )}
                                    >
                                        <td className="px-3 py-1.5 text-muted-foreground">{row.rowIndex}</td>
                                        <td className="px-3 py-1.5 font-medium text-foreground">
                                            {row.buyerName || <span className="text-destructive">—</span>}
                                            {!row.buyerId && row.buyerName && (
                                                <span className="ml-1 text-amber-600">(new)</span>
                                            )}
                                        </td>
                                        <td className="px-3 py-1.5 text-foreground">
                                            {row.categoryName || <span className="text-destructive">—</span>}
                                        </td>
                                        <td className="px-3 py-1.5 text-foreground">
                                            {row.price > 0 ? `₱${row.price}` : <span className="text-destructive">—</span>}
                                            {row.discountAmount > 0 && (
                                                <span className="text-muted-foreground ml-1">(-₱{row.discountAmount})</span>
                                            )}
                                        </td>
                                        <td className="px-3 py-1.5 text-muted-foreground">
                                            {PLATFORM_LABELS[row.platform] ?? row.platform}
                                        </td>
                                        <td className="px-3 py-1.5 text-muted-foreground">
                                            {row.paymentType === "PREPAID" ? (
                                                <span className="text-primary">PF</span>
                                            ) : "COD"}
                                        </td>
                                        <td className="px-3 py-1.5">
                                            {row.error ? (
                                                <span className="text-destructive">{row.error}</span>
                                            ) : (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-green-600" />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Import valid rows */}
                    {validRows.length > 0 && (
                        <Button
                            onClick={() => onImportReady(validRows)}
                            className="w-full"
                        >
                            Import {validRows.length} valid row{validRows.length !== 1 ? "s" : ""}
                            {preview.invalidRows > 0 && ` (${preview.invalidRows} skipped)`}
                        </Button>
                    )}
                </div>
            )}
        </div>
    )
}