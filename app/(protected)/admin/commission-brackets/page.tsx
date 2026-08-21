// app/(protected)/admin/commission-brackets/page.tsx

"use client"

import { useState } from "react"
import {
    useCommissionBrackets,
    useCreateBracket,
    useUpdateBracket,
    useDeleteBracket,
} from "@/features/commission-brackets/hooks/use-commission-brackets"
import type { BracketRow } from "@/features/commission-brackets/services/commission-bracket.service"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PlusIcon, Trash2Icon, CheckIcon, XIcon } from "lucide-react"

type EditState = {
    id: string
    loAmount: string
    hiAmount: string
    rate: string
    cashBonus: string
    sortOrder: string
}

export default function CommissionBracketsPage() {
    const { data: brackets, isLoading } = useCommissionBrackets()
    const createMutation = useCreateBracket()
    const updateMutation = useUpdateBracket()
    const deleteMutation = useDeleteBracket()

    const [editingId, setEditingId] = useState<string | null>(null)
    const [editState, setEditState] = useState<EditState | null>(null)
    const [showAdd, setShowAdd] = useState(false)
    const [newBracket, setNewBracket] = useState({
        loAmount: "",
        hiAmount: "",
        rate: "",
        cashBonus: "",
        sortOrder: "",
    })

    function startEdit(bracket: BracketRow) {
        setEditingId(bracket.id)
        setEditState({
            id: bracket.id,
            loAmount: String(Number(bracket.loAmount)),
            hiAmount: bracket.hiAmount ? String(Number(bracket.hiAmount)) : "",
            rate: String(Number(bracket.rate) * 100),
            cashBonus: String(Number(bracket.cashBonus)),
            sortOrder: String(bracket.sortOrder),
        })
    }

    function cancelEdit() {
        setEditingId(null)
        setEditState(null)
    }

    function saveEdit() {
        if (!editState) return
        updateMutation.mutate(
            {
                id: editState.id,
                input: {
                    loAmount: parseFloat(editState.loAmount),
                    hiAmount: editState.hiAmount ? parseFloat(editState.hiAmount) : null,
                    rate: parseFloat(editState.rate) / 100,
                    cashBonus: parseFloat(editState.cashBonus),
                    sortOrder: parseInt(editState.sortOrder),
                },
            },
            { onSuccess: cancelEdit }
        )
    }

    function handleCreate() {
        createMutation.mutate(
            {
                loAmount: parseFloat(newBracket.loAmount),
                hiAmount: newBracket.hiAmount ? parseFloat(newBracket.hiAmount) : null,
                rate: parseFloat(newBracket.rate) / 100,
                cashBonus: parseFloat(newBracket.cashBonus),
                sortOrder: newBracket.sortOrder ? parseInt(newBracket.sortOrder) : (brackets?.length ?? 0),
            },
            {
                onSuccess: () => {
                    setShowAdd(false)
                    setNewBracket({ loAmount: "", hiAmount: "", rate: "", cashBonus: "", sortOrder: "" })
                },
            }
        )
    }

    return (
        <div className="px-6 py-10 max-w-4xl mx-auto">

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">
                        Commission Brackets
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Tiered commission rates based on average sales per shift. The matching bracket is applied at payroll time.
                    </p>
                </div>
                <Button onClick={() => setShowAdd(true)} disabled={showAdd}>
                    <PlusIcon className="w-4 h-4 mr-1.5" />
                    Add bracket
                </Button>
            </div>

            {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}

            <div className="border border-border">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-border bg-muted/50">
                            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Avg sales/shift lo (₱)</th>
                            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Hi (₱)</th>
                            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Rate (%)</th>
                            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Cash bonus (₱)</th>
                            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Order</th>
                            <th className="px-4 py-2.5" />
                        </tr>
                    </thead>
                    <tbody>
                        {brackets?.map((bracket) => {
                            const isEditing = editingId === bracket.id
                            return (
                                <tr key={bracket.id} className="border-b border-border last:border-0 hover:bg-muted/10">
                                    <td className="px-4 py-2.5">
                                        {isEditing ? (
                                            <Input
                                                value={editState!.loAmount}
                                                onChange={(e) => setEditState({ ...editState!, loAmount: e.target.value })}
                                                className="h-7 w-24 text-xs"
                                                type="number"
                                                min={0}
                                            />
                                        ) : (
                                            <span className="font-medium text-foreground">
                                                ₱{Number(bracket.loAmount).toLocaleString("en-PH")}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        {isEditing ? (
                                            <Input
                                                value={editState!.hiAmount}
                                                onChange={(e) => setEditState({ ...editState!, hiAmount: e.target.value })}
                                                className="h-7 w-24 text-xs"
                                                type="number"
                                                min={0}
                                                placeholder="up"
                                            />
                                        ) : (
                                            <span className="text-muted-foreground">
                                                {bracket.hiAmount
                                                    ? `₱${Number(bracket.hiAmount).toLocaleString("en-PH")}`
                                                    : "up"}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        {isEditing ? (
                                            <Input
                                                value={editState!.rate}
                                                onChange={(e) => setEditState({ ...editState!, rate: e.target.value })}
                                                className="h-7 w-20 text-xs"
                                                type="number"
                                                min={0}
                                                max={100}
                                                step={0.01}
                                            />
                                        ) : (
                                            <span className="font-semibold text-foreground">
                                                {(Number(bracket.rate) * 100).toFixed(2)}%
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        {isEditing ? (
                                            <Input
                                                value={editState!.cashBonus}
                                                onChange={(e) => setEditState({ ...editState!, cashBonus: e.target.value })}
                                                className="h-7 w-24 text-xs"
                                                type="number"
                                                min={0}
                                            />
                                        ) : (
                                            <span className="text-foreground">
                                                ₱{Number(bracket.cashBonus).toLocaleString("en-PH")}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        {isEditing ? (
                                            <Input
                                                value={editState!.sortOrder}
                                                onChange={(e) => setEditState({ ...editState!, sortOrder: e.target.value })}
                                                className="h-7 w-16 text-xs"
                                                type="number"
                                                min={0}
                                            />
                                        ) : (
                                            <span className="text-muted-foreground">{bracket.sortOrder}</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        {isEditing ? (
                                            <div className="flex gap-1">
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-7 w-7 text-green-600 hover:text-green-700"
                                                    onClick={saveEdit}
                                                    disabled={updateMutation.isPending}
                                                >
                                                    <CheckIcon className="w-3.5 h-3.5" />
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-7 w-7 text-muted-foreground"
                                                    onClick={cancelEdit}
                                                >
                                                    <XIcon className="w-3.5 h-3.5" />
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="flex gap-1">
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="h-7 text-xs"
                                                    onClick={() => startEdit(bracket)}
                                                >
                                                    Edit
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                                    onClick={() => deleteMutation.mutate(bracket.id)}
                                                    disabled={deleteMutation.isPending}
                                                >
                                                    <Trash2Icon className="w-3.5 h-3.5" />
                                                </Button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}

                        {/* Add new bracket row */}
                        {showAdd && (
                            <tr className="border-b border-border bg-primary/5">
                                <td className="px-4 py-2.5">
                                    <Input
                                        value={newBracket.loAmount}
                                        onChange={(e) => setNewBracket({ ...newBracket, loAmount: e.target.value })}
                                        className="h-7 w-24 text-xs"
                                        type="number"
                                        min={0}
                                        placeholder="0"
                                    />
                                </td>
                                <td className="px-4 py-2.5">
                                    <Input
                                        value={newBracket.hiAmount}
                                        onChange={(e) => setNewBracket({ ...newBracket, hiAmount: e.target.value })}
                                        className="h-7 w-24 text-xs"
                                        type="number"
                                        min={0}
                                        placeholder="up"
                                    />
                                </td>
                                <td className="px-4 py-2.5">
                                    <Input
                                        value={newBracket.rate}
                                        onChange={(e) => setNewBracket({ ...newBracket, rate: e.target.value })}
                                        className="h-7 w-20 text-xs"
                                        type="number"
                                        min={0}
                                        max={100}
                                        step={0.01}
                                        placeholder="0.00"
                                    />
                                </td>
                                <td className="px-4 py-2.5">
                                    <Input
                                        value={newBracket.cashBonus}
                                        onChange={(e) => setNewBracket({ ...newBracket, cashBonus: e.target.value })}
                                        className="h-7 w-24 text-xs"
                                        type="number"
                                        min={0}
                                        placeholder="0"
                                    />
                                </td>
                                <td className="px-4 py-2.5">
                                    <Input
                                        value={newBracket.sortOrder}
                                        onChange={(e) => setNewBracket({ ...newBracket, sortOrder: e.target.value })}
                                        className="h-7 w-16 text-xs"
                                        type="number"
                                        min={0}
                                        placeholder="auto"
                                    />
                                </td>
                                <td className="px-4 py-2.5">
                                    <div className="flex gap-1">
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            className="h-7 w-7 text-green-600 hover:text-green-700"
                                            onClick={handleCreate}
                                            disabled={createMutation.isPending}
                                        >
                                            <CheckIcon className="w-3.5 h-3.5" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            className="h-7 w-7 text-muted-foreground"
                                            onClick={() => setShowAdd(false)}
                                        >
                                            <XIcon className="w-3.5 h-3.5" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <p className="text-xs text-muted-foreground mt-3">
                Commission is computed as: <code className="bg-muted px-1">totalRevenue × rate + cashBonus</code>, where the bracket is determined by the seller's average sales per shift for the pay period.
            </p>

        </div>
    )
}