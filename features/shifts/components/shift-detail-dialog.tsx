"use client"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import type { ShiftRow } from "@/features/shifts"
import { useAcknowledgeAlert, useRemoveClaim } from "@/features/shifts"
import { getSellerColor, sellerChipStyle } from "@/features/shifts/utils/seller-colors"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { motion } from "framer-motion"
import {
    AlertTriangleIcon,
    ArrowRightIcon,
    CheckCircleIcon,
    CheckIcon,
    ClockIcon,
    MoonIcon,
    PencilIcon,
    ShieldCheckIcon,
    SunIcon,
    SunMediumIcon,
    UserIcon,
    UsersIcon,
    XIcon,
} from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { AssignSellerDialog } from "./assign-seller-dialog"

// ── constants ─────────────────────────────────────────────────────────────────

const SHIFT_ICONS: Record<string, React.ElementType> = {
    MORNING: SunIcon,
    AFTERNOON: SunMediumIcon,
    EVENING: MoonIcon,
}

const SHIFT_HOURS: Record<string, string> = {
    MORNING: "5:00 AM – 10:00 AM",
    AFTERNOON: "11:00 AM – 5:00 PM",
    EVENING: "6:00 PM – 12:00 AM",
}

const STATUS_CONFIG = {
    OPEN: { label: "Open", dot: "bg-[oklch(0.923_0.003_48.717)]", text: "text-[oklch(0.553_0.013_58.071)]" },
    ACTIVE: { label: "Active", dot: "bg-[oklch(0.518_0.253_323.949)]", text: "text-[oklch(0.518_0.253_323.949)]" },
    COMPLETED: { label: "Completed", dot: "bg-[oklch(0.923_0.003_48.717)]", text: "text-[oklch(0.553_0.013_58.071)]" },
}

// ── helpers ───────────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <p className="text-[9px] font-semibold tracking-[0.18em] uppercase text-[oklch(0.553_0.013_58.071)] mb-2">
            {children}
        </p>
    )
}

function Divider() {
    return <div className="border-t border-[oklch(0.923_0.003_48.717)]" />
}

// ── seller row ────────────────────────────────────────────────────────────────

function SellerRow({
    sellerId,
    name,
    username,
    role,
    strikethrough,
    rightSlot,
}: {
    sellerId: string
    name: string
    username: string
    role?: string
    strikethrough?: boolean
    rightSlot?: React.ReactNode
}) {
    const color = getSellerColor(sellerId)

    return (
        <div className="flex items-center gap-3 py-2">
            {/* Avatar */}
            <div
                className="flex size-7 shrink-0 items-center justify-center text-[10px] font-bold"
                style={{ backgroundColor: color.bg, color: color.border, border: `1px solid ${color.border}` }}
            >
                {name[0]?.toUpperCase()}
            </div>

            {/* Name + username */}
            <div className="flex-1 min-w-0">
                <p className={cn(
                    "text-xs font-medium leading-tight",
                    strikethrough
                        ? "line-through text-[oklch(0.553_0.013_58.071)]"
                        : "text-[oklch(0.147_0.004_49.25)]"
                )}>
                    {name}
                    {strikethrough && (
                        <span className="ml-1.5 text-[9px] font-semibold tracking-wide no-underline" style={{ textDecoration: "none" }}>
                            covered
                        </span>
                    )}
                </p>
                <p className="text-[10px] text-[oklch(0.553_0.013_58.071)]">@{username}</p>
            </div>

            {/* Role badge */}
            {role && (
                <span className="text-[9px] font-semibold tracking-widest uppercase text-[oklch(0.553_0.013_58.071)] bg-[oklch(0.985_0.001_106.423)] border border-[oklch(0.923_0.003_48.717)] px-1.5 py-0.5 shrink-0">
                    {role}
                </span>
            )}

            {rightSlot}
        </div>
    )
}

// ── main dialog ───────────────────────────────────────────────────────────────

type Props = {
    shift: ShiftRow
    open: boolean
    onClose: () => void
    isAdmin?: boolean
}

export function ShiftDetailDialog({ shift, open, onClose, isAdmin }: Props) {
    const [showAssign, setShowAssign] = useState(false)

    const acknowledgeMutation = useAcknowledgeAlert(shift.id)
    const removeMutation = useRemoveClaim(shift.id)

    const Icon = SHIFT_ICONS[shift.shiftType] ?? SunIcon
    const statusCfg = STATUS_CONFIG[shift.status]

    const activeClaims = shift.claims.filter(c => c.status === "ACTIVE")
    const primaryClaims = activeClaims.filter(c => !c.isBackup)
    const backupClaims = activeClaims.filter(c => c.isBackup)
    const unacknowledgedBackups = backupClaims.filter(c => !c.alertAcknowledged)
    const acknowledgedBackups = backupClaims.filter(c => c.alertAcknowledged)

    const shiftDate = new Date(shift.date.split("T")[0] + "T00:00:00")
    const dateLabel = format(shiftDate, "EEE, MMM d, yyyy")
    const isPending = acknowledgeMutation.isPending || removeMutation.isPending

    // Determine if assigned seller is covered by a different primary claimer
    const primaryClaimerIds = new Set(primaryClaims.map(c => c.sellerId))
    const assignedIsCovered = shift.assignedSellerId
        && primaryClaims.length > 0
        && !primaryClaimerIds.has(shift.assignedSellerId)

    // Header gradient from dominant seller
    // Priority: primary claimer → assigned seller → first backup claimer → null
    const dominantSellerId =
        primaryClaims[0]?.sellerId
        ?? shift.assignedSellerId
        ?? backupClaims[0]?.sellerId
        ?? null
    const headerColor = dominantSellerId ? getSellerColor(dominantSellerId) : null

    return (
        <>
            <Dialog open={open} onOpenChange={o => !o && onClose()}>
                <DialogContent className="max-w-md p-0 overflow-hidden gap-0">
                    {/* Colored header */}
                    <div
                        className="px-5 py-4 border-b border-[oklch(0.923_0.003_48.717)]"
                        style={headerColor ? { backgroundColor: headerColor.bg } : { backgroundColor: "oklch(0.985 0.001 106.423)" }}
                    >
                        <DialogHeader>
                            <div className="flex items-start gap-3">
                                <div
                                    className="flex size-9 shrink-0 items-center justify-center mt-0.5"
                                    style={headerColor
                                        ? { backgroundColor: headerColor.border + "22", color: headerColor.border }
                                        : { backgroundColor: "oklch(0.923 0.003 48.717 / 0.4)", color: "oklch(0.553 0.013 58.071)" }
                                    }
                                >
                                    <Icon size={18} />
                                </div>
                                <div>
                                    <DialogTitle className="text-base font-light tracking-tight text-[oklch(0.147_0.004_49.25)]">
                                        {shift.shiftType.charAt(0) + shift.shiftType.slice(1).toLowerCase()} Shift
                                    </DialogTitle>
                                    <p className="text-xs text-[oklch(0.553_0.013_58.071)] mt-0.5">{dateLabel}</p>
                                    <div className="flex items-center gap-1.5 mt-1.5">
                                        <ClockIcon size={10} className="text-[oklch(0.553_0.013_58.071)]" />
                                        <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                            {SHIFT_HOURS[shift.shiftType]}
                                        </span>
                                        <span className="mx-1 text-[oklch(0.923_0.003_48.717)]">·</span>
                                        <span className={cn("size-1.5 rounded-full", statusCfg.dot)} />
                                        <span className={cn("text-[10px] font-semibold tracking-widest uppercase", statusCfg.text)}>
                                            {statusCfg.label}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </DialogHeader>
                    </div>

                    {/* Body */}
                    <div className="flex flex-col divide-y divide-[oklch(0.923_0.003_48.717)] max-h-[60vh] overflow-y-auto">

                        {/* Assignment */}
                        <div className="px-5 py-4">
                            <div className="flex items-center justify-between mb-2">
                                <SectionLabel>Assigned Seller</SectionLabel>
                                {isAdmin && shift.status !== "COMPLETED" && (
                                    <button
                                        type="button"
                                        onClick={() => setShowAssign(true)}
                                        className="flex items-center gap-1 text-[10px] font-medium text-[oklch(0.518_0.253_323.949)] hover:underline underline-offset-2 transition-colors -mt-2"
                                    >
                                        <PencilIcon size={10} />
                                        Change
                                    </button>
                                )}
                            </div>

                            {shift.assignedSeller ? (
                                <SellerRow
                                    sellerId={shift.assignedSeller.id}
                                    name={shift.assignedSeller.name}
                                    username={shift.assignedSeller.username}
                                    role="assigned"
                                    strikethrough={!!assignedIsCovered}
                                />
                            ) : (
                                <div className="flex items-center gap-2 py-2">
                                    <UserIcon size={13} className="text-[oklch(0.923_0.003_48.717)]" />
                                    <span className="text-xs text-[oklch(0.553_0.013_58.071)]">
                                        No seller assigned
                                    </span>
                                    {isAdmin && shift.status !== "COMPLETED" && (
                                        <button
                                            type="button"
                                            onClick={() => setShowAssign(true)}
                                            className="text-[10px] font-medium text-[oklch(0.518_0.253_323.949)] hover:underline underline-offset-2 ml-auto"
                                        >
                                            Assign →
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Active claims */}
                        {activeClaims.length > 0 && (
                            <div className="px-5 py-4">
                                <SectionLabel>
                                    Active Claims ({activeClaims.length})
                                </SectionLabel>

                                {/* Primary claimers */}
                                {primaryClaims.map(claim => (
                                    <SellerRow
                                        key={claim.id}
                                        sellerId={claim.seller.id}
                                        name={claim.seller.name}
                                        username={claim.seller.username}
                                        role="primary"
                                        rightSlot={
                                            <CheckCircleIcon size={13} className="text-emerald-500 shrink-0" />
                                        }
                                    />
                                ))}
                            </div>
                        )}

                        {/* Backup claims — unacknowledged */}
                        {unacknowledgedBackups.length > 0 && (
                            <div className="px-5 py-4 bg-amber-50/50">
                                <div className="flex items-center gap-1.5 mb-2">
                                    <AlertTriangleIcon size={11} className="text-amber-500" />
                                    <SectionLabel>
                                        Backup Alerts ({unacknowledgedBackups.length})
                                    </SectionLabel>
                                </div>

                                <div className="flex flex-col gap-1">
                                    {unacknowledgedBackups.map(claim => (
                                        <motion.div
                                            key={claim.id}
                                            layout
                                            exit={{ opacity: 0, height: 0 }}
                                            className="flex items-center gap-3 py-2"
                                        >
                                            <div
                                                className="flex size-7 shrink-0 items-center justify-center text-[10px] font-bold"
                                                style={{ ...sellerChipStyle(claim.seller.id), border: `1px solid ${getSellerColor(claim.seller.id).border}` }}
                                            >
                                                {claim.seller.name[0]?.toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                                    {claim.seller.name}
                                                </p>
                                                <p className="text-[10px] text-amber-600">
                                                    Claimed as backup · needs acknowledgement
                                                </p>
                                            </div>
                                            {isAdmin && (
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <motion.button
                                                        type="button"
                                                        whileTap={{ scale: 0.88 }}
                                                        disabled={isPending}
                                                        onClick={() => acknowledgeMutation.mutate(claim.id)}
                                                        className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors disabled:opacity-50"
                                                        title="Acknowledge backup"
                                                    >
                                                        <CheckIcon size={10} />
                                                        OK
                                                    </motion.button>
                                                    <motion.button
                                                        type="button"
                                                        whileTap={{ scale: 0.88 }}
                                                        disabled={isPending}
                                                        onClick={() => removeMutation.mutate(claim.id)}
                                                        className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 transition-colors disabled:opacity-50"
                                                        title="Remove backup — TODO: notify seller"
                                                    >
                                                        <XIcon size={10} />
                                                        Remove
                                                    </motion.button>
                                                </div>
                                            )}
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Acknowledged backups */}
                        {acknowledgedBackups.length > 0 && (
                            <div className="px-5 py-4">
                                <SectionLabel>
                                    Acknowledged Backups ({acknowledgedBackups.length})
                                </SectionLabel>
                                {acknowledgedBackups.map(claim => (
                                    <SellerRow
                                        key={claim.id}
                                        sellerId={claim.seller.id}
                                        name={claim.seller.name}
                                        username={claim.seller.username}
                                        role="backup"
                                        rightSlot={
                                            <div className="flex items-center gap-1 shrink-0">
                                                <CheckIcon size={11} className="text-emerald-500" />
                                                <span className="text-[10px] text-emerald-600">noted</span>
                                                {isAdmin && (
                                                    <motion.button
                                                        type="button"
                                                        whileTap={{ scale: 0.88 }}
                                                        disabled={isPending}
                                                        onClick={() => removeMutation.mutate(claim.id)}
                                                        className="ml-1 flex size-5 items-center justify-center text-[oklch(0.553_0.013_58.071)] hover:text-destructive transition-colors"
                                                        title="Remove — TODO: notify seller"
                                                    >
                                                        <XIcon size={10} />
                                                    </motion.button>
                                                )}
                                            </div>
                                        }
                                    />
                                ))}
                            </div>
                        )}

                        {/* Empty state — no claims */}
                        {activeClaims.length === 0 && (
                            <div className="px-5 py-4">
                                <SectionLabel>Claims</SectionLabel>
                                <div className="flex items-center gap-2 py-2">
                                    <UsersIcon size={13} className="text-[oklch(0.923_0.003_48.717)]" />
                                    <span className="text-xs text-[oklch(0.553_0.013_58.071)]">
                                        No one has claimed this shift yet.
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Summary stats */}
                        <div className="px-5 py-3 bg-[oklch(0.985_0.001_106.423)]">
                            <div className="flex items-center gap-4 flex-wrap">
                                <div className="flex items-center gap-1.5">
                                    <UsersIcon size={11} className="text-[oklch(0.553_0.013_58.071)]" />
                                    <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                        {activeClaims.length} claim{activeClaims.length !== 1 ? "s" : ""}
                                    </span>
                                </div>
                                {backupClaims.length > 0 && (
                                    <div className="flex items-center gap-1.5">
                                        <ShieldCheckIcon size={11} className="text-[oklch(0.553_0.013_58.071)]" />
                                        <span className="text-[10px] text-[oklch(0.553_0.013_58.071)]">
                                            {backupClaims.length} backup{backupClaims.length !== 1 ? "s" : ""}
                                        </span>
                                    </div>
                                )}
                                {unacknowledgedBackups.length > 0 && (
                                    <div className="flex items-center gap-1.5">
                                        <AlertTriangleIcon size={11} className="text-amber-500" />
                                        <span className="text-[10px] text-amber-600 font-medium">
                                            {unacknowledgedBackups.length} pending alert{unacknowledgedBackups.length !== 1 ? "s" : ""}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick actions */}
                        {isAdmin && shift.status !== "COMPLETED" && (
                            <div className="px-5 py-4">
                                <SectionLabel>Quick Actions</SectionLabel>
                                <div className="flex flex-col gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowAssign(true)}
                                        className="flex items-center justify-between px-3 py-2.5 border border-[oklch(0.923_0.003_48.717)] hover:border-[oklch(0.518_0.253_323.949/0.4)] hover:bg-[oklch(0.985_0.001_106.423)] transition-colors group"
                                    >
                                        <span className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                            Change seller assignment
                                        </span>
                                        <ArrowRightIcon size={12} className="text-[oklch(0.923_0.003_48.717)] group-hover:text-[oklch(0.518_0.253_323.949)] transition-colors" />
                                    </button>
                                    <Link
                                        href="/admin/shifts/create"
                                        onClick={onClose}
                                        className="flex items-center justify-between px-3 py-2.5 border border-[oklch(0.923_0.003_48.717)] hover:border-[oklch(0.518_0.253_323.949/0.4)] hover:bg-[oklch(0.985_0.001_106.423)] transition-colors group"
                                    >
                                        <span className="text-xs font-medium text-[oklch(0.147_0.004_49.25)]">
                                            Go to shift builder
                                        </span>
                                        <ArrowRightIcon size={12} className="text-[oklch(0.923_0.003_48.717)] group-hover:text-[oklch(0.518_0.253_323.949)] transition-colors" />
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Nested assign dialog */}
            {isAdmin && (
                <AssignSellerDialog
                    shift={shift}
                    open={showAssign}
                    onClose={() => { setShowAssign(false); onClose() }}
                />
            )}
        </>
    )
}