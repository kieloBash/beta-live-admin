// features/shifts/components/shift-block.tsx

"use client"

import { useState } from "react"
import type { ShiftRow } from "@/features/shifts"
import { useAcknowledgeAlert, useRemoveClaim } from "@/features/shifts"
import { AssignSellerDialog } from "./assign-seller-dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangleIcon, CheckIcon, XIcon, UserIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type Props = {
    shift: ShiftRow
    isAdmin?: boolean
}

const STATUS_STYLES = {
    OPEN: "border-border bg-card",
    ACTIVE: "border-primary/30 bg-primary/5",
    COMPLETED: "border-border bg-muted/30 opacity-60",
}

export function ShiftBlock({ shift, isAdmin }: Props) {
    const [showAssign, setShowAssign] = useState(false)
    const acknowledgeMutation = useAcknowledgeAlert(shift.id)
    const removeMutation = useRemoveClaim(shift.id)

    const hasUnacknowledgedAlerts = shift.claims.some(
        (c) => c.isBackup && !c.alertAcknowledged
    )

    return (
        <>
            <div
                className={cn(
                    "border p-3 text-xs space-y-2 min-h-[100px]",
                    STATUS_STYLES[shift.status]
                )}
            >
                {/* Assigned seller */}
                <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1 text-muted-foreground">
                        <UserIcon className="w-3 h-3" />
                        <span className="truncate">
                            {shift.assignedSeller
                                ? shift.assignedSeller.name
                                : "Unassigned"}
                        </span>
                    </div>
                    {isAdmin && shift.status !== "COMPLETED" && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-5 px-1 text-xs"
                            onClick={() => setShowAssign(true)}
                        >
                            {shift.assignedSeller ? "Change" : "Assign"}
                        </Button>
                    )}
                </div>

                {/* Claims */}
                {shift.claims.length > 0 && (
                    <div className="space-y-1.5">
                        {shift.claims.map((claim) => (
                            <div key={claim.id} className="space-y-0.5">
                                <div className="flex items-center justify-between gap-1">
                                    <div className="flex items-center gap-1">
                                        {claim.isBackup && (
                                            <AlertTriangleIcon className="w-3 h-3 text-amber-500 shrink-0" />
                                        )}
                                        <span
                                            className={cn(
                                                "truncate",
                                                claim.status === "COMPLETED"
                                                    ? "line-through text-muted-foreground"
                                                    : "text-foreground font-medium"
                                            )}
                                        >
                                            {claim.seller.name}
                                        </span>
                                        {claim.isBackup && (
                                            <span className="text-amber-600">(backup)</span>
                                        )}
                                    </div>

                                    {/* Admin actions for unacknowledged backup claims */}
                                    {isAdmin && claim.isBackup && !claim.alertAcknowledged && (
                                        <div className="flex items-center gap-0.5 shrink-0">
                                            {/* Acknowledge */}
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-5 w-5 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                                                disabled={acknowledgeMutation.isPending || removeMutation.isPending}
                                                onClick={() => acknowledgeMutation.mutate(claim.id)}
                                                title="Acknowledge backup"
                                            >
                                                <CheckIcon className="w-3 h-3" />
                                            </Button>

                                            {/* Disapprove / Remove */}
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-5 w-5 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                disabled={acknowledgeMutation.isPending || removeMutation.isPending}
                                                onClick={() => removeMutation.mutate(claim.id)}
                                                title="Remove backup claim"
                                            >
                                                <XIcon className="w-3 h-3" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Status */}
                <div className="pt-1 flex items-center gap-1.5">
                    <span
                        className={cn(
                            "text-xs font-medium",
                            shift.status === "OPEN" && "text-muted-foreground",
                            shift.status === "ACTIVE" && "text-primary",
                            shift.status === "COMPLETED" && "text-muted-foreground"
                        )}
                    >
                        {shift.status}
                    </span>
                    {hasUnacknowledgedAlerts && (
                        <span className="text-amber-600">⚠ backup alert</span>
                    )}
                </div>
            </div>

            {isAdmin && (
                <AssignSellerDialog
                    shift={shift}
                    open={showAssign}
                    onClose={() => setShowAssign(false)}
                />
            )}
        </>
    )
}