// features/expenses/components/expense-section.tsx

"use client"

import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useExpenses, useCreateExpense, useDeleteExpense, EXPENSE_TYPE_LABELS } from "@/features/expenses"
import { createExpenseSchema } from "@/features/expenses/schemas/expenses.schema"
import type { CreateExpenseInput } from "@/features/expenses"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Trash2Icon, PlusIcon } from "lucide-react"

type Props = {
    saleId: string
    totalAmount: number
}

export function ExpenseSection({ saleId, totalAmount }: Props) {
    const [showForm, setShowForm] = useState(false)
    const { data: expenses } = useExpenses(saleId)
    const createMutation = useCreateExpense(saleId)
    const deleteMutation = useDeleteExpense(saleId)

    const form = useForm<CreateExpenseInput>({
        resolver: zodResolver(createExpenseSchema),
        defaultValues: { type: "PLATFORM_FEE", amount: 0, note: "" },
    })

    const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) ?? 0
    const netProfit = totalAmount - totalExpenses

    function onSubmit(data: CreateExpenseInput) {
        createMutation.mutate(data, {
            onSuccess: () => {
                form.reset({ type: "PLATFORM_FEE", amount: 0, note: "" })
                setShowForm(false)
            },
        })
    }

    return (
        <div className="px-4 py-3 border-t border-border space-y-2">
            <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
                    Expenses
                </p>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs"
                    onClick={() => setShowForm(!showForm)}
                >
                    <PlusIcon className="w-3 h-3 mr-1" />
                    Add
                </Button>
            </div>

            {expenses && expenses.length > 0 && (
                <div className="space-y-1">
                    {expenses.map((expense) => (
                        <div key={expense.id} className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">
                                {EXPENSE_TYPE_LABELS[expense.type]}
                                {expense.note && ` — ${expense.note}`}
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="text-foreground font-medium">
                                    -₱{Number(expense.amount).toLocaleString("en-PH")}
                                </span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-4 w-4 text-muted-foreground hover:text-destructive"
                                    onClick={() => deleteMutation.mutate(expense.id)}
                                >
                                    <Trash2Icon className="w-3 h-3" />
                                </Button>
                            </div>
                        </div>
                    ))}

                    <div className="flex justify-between text-xs pt-1 border-t border-border">
                        <span className="font-medium text-foreground">Net profit</span>
                        <span className={`font-bold ${netProfit >= 0 ? "text-green-600" : "text-destructive"}`}>
                            ₱{netProfit.toLocaleString("en-PH")}
                        </span>
                    </div>
                </div>
            )}

            {showForm && (
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2 pt-2 border-t border-border">
                    <div className="flex gap-2">
                        <Controller
                            name="type"
                            control={form.control}
                            render={({ field }) => (
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger className="w-36 h-7 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(EXPENSE_TYPE_LABELS).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                        <Controller
                            name="amount"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid} className="flex-1">
                                    <Input
                                        {...field}
                                        type="number"
                                        min={0}
                                        step={0.01}
                                        placeholder="Amount"
                                        className="h-7 text-xs"
                                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                    />
                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            )}
                        />
                    </div>
                    <Controller
                        name="note"
                        control={form.control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                placeholder="Note (optional)"
                                className="h-7 text-xs"
                            />
                        )}
                    />
                    <div className="flex gap-1">
                        <Button type="submit" size="sm" className="h-6 text-xs" disabled={createMutation.isPending}>
                            {createMutation.isPending ? "Adding…" : "Add expense"}
                        </Button>
                        <Button type="button" variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setShowForm(false)}>
                            Cancel
                        </Button>
                    </div>
                </form>
            )}
        </div>
    )
}