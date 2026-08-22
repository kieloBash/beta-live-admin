"use client"

import type { ShiftRow } from "@/features/shifts"
import { getSellerColor, sellerChipStyle } from "@/features/shifts/utils/seller-colors"
import { cn } from "@/lib/utils"
import { AlertTriangleIcon, UserIcon } from "lucide-react"

type Props = {
    shift: ShiftRow
    onClick?: () => void
}

const STATUS_CONFIG = {
    OPEN: { label: "Open", dot: "bg-[oklch(0.923_0.003_48.717)]", text: "text-[oklch(0.553_0.013_58.071)]" },
    ACTIVE: { label: "Active", dot: "bg-[oklch(0.518_0.253_323.949)]", text: "text-[oklch(0.518_0.253_323.949)]" },
    COMPLETED: { label: "Done", dot: "bg-[oklch(0.923_0.003_48.717)]", text: "text-[oklch(0.553_0.013_58.071)]" },
}

// ── helpers ───────────────────────────────────────────────────────────────────

/**
 * Determines the "dominant" seller for color theming.
 * Priority: first active non-backup claimer → assigned seller → first backup claimer → null
 * Neutral only when shift is truly unclaimed and unassigned.
 */
function getDominantSellerId(shift: ShiftRow): string | null {
    const activeClaims = shift.claims.filter(c => c.status === "ACTIVE")
    const primaryClaimer = activeClaims.find(c => !c.isBackup)
    const backupClaimer = activeClaims.find(c => c.isBackup)
    return primaryClaimer?.sellerId ?? shift.assignedSellerId ?? backupClaimer?.sellerId ?? null
}

// ── main component ────────────────────────────────────────────────────────────

export function ShiftBlock({ shift, onClick }: Props) {
    const isCompleted = shift.status === "COMPLETED"
    const statusCfg = STATUS_CONFIG[shift.status]

    const activeClaims = shift.claims.filter(c => c.status === "ACTIVE")
    const primaryClaims = activeClaims.filter(c => !c.isBackup)
    const backupClaims = activeClaims.filter(c => c.isBackup)
    const unacknowledgedCount = backupClaims.filter(c => !c.alertAcknowledged).length

    const dominantSellerId = getDominantSellerId(shift)
    const dominantColor = dominantSellerId ? getSellerColor(dominantSellerId) : null

    // Is the assigned seller covered by a different primary claimer?
    const primaryClaimerIds = new Set(primaryClaims.map(c => c.sellerId))
    const assignedIsCovered = shift.assignedSellerId
        && primaryClaims.length > 0
        && !primaryClaimerIds.has(shift.assignedSellerId)

    console.log(shift.date)
    console.log(shift.claims)

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={e => e.key === "Enter" && onClick?.()}
            className={cn(
                "flex flex-col h-full min-h-[90px] cursor-pointer transition-all duration-150",
                "hover:brightness-95 focus:outline-none focus:ring-1 focus:ring-[oklch(0.518_0.253_323.949/0.5)]",
                isCompleted && "opacity-55"
            )}
            style={dominantColor ? { backgroundColor: dominantColor.bg } : { backgroundColor: "white" }}
        >
            <div className="flex flex-col gap-2 p-2.5 flex-1">

                {/* Primary claimer(s) */}
                {primaryClaims.length > 0 ? (
                    <div className="flex flex-col gap-1.5">
                        {primaryClaims.map(claim => (
                            <span
                                key={claim.id}
                                className="inline-flex items-center gap-1 self-start text-[10px] font-semibold px-1.5 py-0.5 border leading-none"
                                style={sellerChipStyle(claim.seller.id)}
                            >
                                <span
                                    className="size-1.5 rounded-full shrink-0"
                                    style={{ backgroundColor: getSellerColor(claim.seller.id).border }}
                                />
                                {claim.seller.name}
                            </span>
                        ))}

                        {/* Assigned seller — show with strikethrough if covered */}
                        {assignedIsCovered && shift.assignedSeller && (
                            <span className="inline-flex items-center gap-1 self-start text-[10px] text-[oklch(0.553_0.013_58.071)] leading-none">
                                <span className="line-through">{shift.assignedSeller.name}</span>
                                <span className="text-[9px] text-[oklch(0.553_0.013_58.071/0.7)] no-underline">
                                    covered
                                </span>
                            </span>
                        )}
                    </div>
                ) : shift.assignedSeller ? (
                    /* No claimer yet — show assigned seller */
                    <span
                        className="inline-flex items-center gap-1 self-start text-[10px] font-semibold px-1.5 py-0.5 border leading-none"
                        style={sellerChipStyle(shift.assignedSeller.id)}
                    >
                        <span
                            className="size-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: getSellerColor(shift.assignedSeller.id).border }}
                        />
                        {shift.assignedSeller.name}
                    </span>
                ) : shift.claims.length > 0 ? (
                    <span
                        key={shift.claims[0].id}
                        className="inline-flex items-center gap-1 self-start text-[10px] font-semibold px-1.5 py-0.5 border leading-none"
                        style={sellerChipStyle(shift.claims[0].seller.id)}
                    >
                        <span
                            className="size-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: getSellerColor(shift.claims[0].seller.id).border }}
                        />
                        {shift.claims[0].seller.name}---
                    </span>
                )
                    : (
                        /* Truly unassigned */
                        <div className="flex items-center gap-1">
                            <UserIcon size={10} className="text-[oklch(0.923_0.003_48.717)]" />
                            <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                Unassigned
                            </span>
                        </div>
                    )}

                {/* Status + backup badge row */}
                <div className="flex items-center justify-between gap-1 mt-auto">
                    <div className="flex items-center gap-1.5">
                        <span className={cn("size-1.5 rounded-full shrink-0", statusCfg.dot)} />
                        <span className={cn(
                            "text-[9px] font-semibold tracking-widest uppercase",
                            statusCfg.text
                        )}>
                            {statusCfg.label}
                        </span>
                    </div>

                    {/* Backup badge */}
                    {backupClaims.length > 0 && (
                        <span className={cn(
                            "flex items-center gap-0.5 text-[9px] font-semibold px-1.5 py-0.5 shrink-0",
                            unacknowledgedCount > 0
                                ? "bg-amber-100 text-amber-700 border border-amber-200"
                                : "bg-[oklch(0.985_0.001_106.423)] text-[oklch(0.553_0.013_58.071)] border border-[oklch(0.923_0.003_48.717)]"
                        )}>
                            {unacknowledgedCount > 0 && (
                                <AlertTriangleIcon size={8} className="text-amber-500 shrink-0" />
                            )}
                            +{backupClaims.length} bkp
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
}