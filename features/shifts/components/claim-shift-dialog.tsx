// features/shifts/components/claim-shift-dialog.tsx

"use client"

import { useClaimShift } from "@/features/shifts"
import type { ShiftRow } from "@/features/shifts"
import { useAuthStore } from "@/features/auth"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangleIcon } from "lucide-react"

type Props = {
    shift: ShiftRow
    open: boolean
    onClose: () => void
    onSuccess?: () => void
}

const SHIFT_TYPE_LABELS = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
}

export function ClaimShiftDialog({ shift, open, onClose, onSuccess }: Props) {
    const user = useAuthStore((s) => s.user)
    const mutation = useClaimShift(shift.id)

    const isBackup =
        !shift.assignedSellerId || shift.assignedSellerId !== user?.id

    const dateLabel = new Date(shift.date).toLocaleDateString("en-PH", {
        weekday: "long",
        month: "long",
        day: "numeric",
    })

    function handleClaim() {
        if (!user) return
        mutation.mutate(
            { sellerId: user.id },
            {
                onSuccess: () => {
                    onClose()
                    onSuccess?.()
                },
            }
        )
    }

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>Claim shift</DialogTitle>
                    <DialogDescription>
                        {SHIFT_TYPE_LABELS[shift.shiftType]} — {dateLabel}
                    </DialogDescription>
                </DialogHeader>

                {isBackup && (
                    <div className="flex items-start gap-2 px-3 py-2 bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                        <AlertTriangleIcon className="w-4 h-4 shrink-0 mt-0.5" />
                        <p>
                            {shift.assignedSellerId
                                ? `This shift is assigned to ${shift.assignedSeller?.name}. You will be recorded as a backup seller and the admin will be notified.`
                                : "This shift has no assigned seller. You will be recorded as a backup and the admin will be notified."}
                        </p>
                    </div>
                )}

                {!isBackup && (
                    <p className="text-sm text-muted-foreground">
                        You are the assigned seller for this shift. Confirm to claim it.
                    </p>
                )}

                {mutation.error && (
                    <p className="text-sm text-destructive">
                        {mutation.error instanceof Error
                            ? mutation.error.message
                            : "Something went wrong"}
                    </p>
                )}

                <div className="flex gap-2 pt-2">
                    <Button
                        onClick={handleClaim}
                        disabled={mutation.isPending}
                        className="flex-1"
                    >
                        {mutation.isPending ? "Claiming…" : "Claim shift"}
                    </Button>
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={mutation.isPending}
                        className="flex-1"
                    >
                        Cancel
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}