// features/shifts/components/assign-seller-dialog.tsx

"use client"

import { useState } from "react"
import { useUpdateShift } from "@/features/shifts"
import { useUsers } from "@/features/users"
import type { ShiftRow } from "@/features/shifts"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"

type Props = {
    shift: ShiftRow
    open: boolean
    onClose: () => void
}

const SHIFT_TYPE_LABELS = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
}

export function AssignSellerDialog({ shift, open, onClose }: Props) {
    const { data: users } = useUsers()
    const mutation = useUpdateShift(shift.id)
    const [selectedSellerId, setSelectedSellerId] = useState(
        shift.assignedSellerId ?? ""
    )

    const sellers = users?.filter(
        (u) => u.role === "SELLER" && u.isActive
    )

    function handleSave() {
        mutation.mutate(
            { assignedSellerId: selectedSellerId || null },
            { onSuccess: onClose }
        )
    }

    const dateLabel = new Date(shift.date).toLocaleDateString("en-PH", {
        weekday: "short",
        month: "short",
        day: "numeric",
    })

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>Assign seller</DialogTitle>
                </DialogHeader>

                <p className="text-sm text-muted-foreground">
                    {SHIFT_TYPE_LABELS[shift.shiftType]} — {dateLabel}
                </p>

                <Field>
                    <FieldLabel htmlFor="seller-select">Seller</FieldLabel>
                    <Select
                        value={selectedSellerId}
                        onValueChange={(e) => setSelectedSellerId(e!)}
                    >
                        <SelectTrigger id="seller-select">
                            <SelectValue placeholder="Unassigned" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="">Unassigned</SelectItem>
                            {sellers?.map((seller) => (
                                <SelectItem key={seller.id} value={seller.id}>
                                    {seller.name} (@{seller.username})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>

                <div className="flex gap-2 pt-2">
                    <Button
                        onClick={handleSave}
                        disabled={mutation.isPending}
                        className="flex-1"
                    >
                        {mutation.isPending ? "Saving…" : "Save"}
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
        </Dialog >
    )
}