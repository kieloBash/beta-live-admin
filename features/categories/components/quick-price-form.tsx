// features/categories/components/quick-price-form.tsx

"use client"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { addQuickPriceSchema, useAddQuickPrice } from "@/features/categories"
import type { AddQuickPriceInput } from "@/features/categories"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"

type Props = {
    categoryId: string
}

export function QuickPriceForm({ categoryId }: Props) {
    const mutation = useAddQuickPrice(categoryId)

    const form = useForm<AddQuickPriceInput>({
        resolver: zodResolver(addQuickPriceSchema),
        defaultValues: { price: 0 },
    })

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
        if (error instanceof Error) return error.message
        return "Something went wrong"
    }

    function onSubmit(data: AddQuickPriceInput) {
        mutation.mutate(data, {
            onSuccess: () => form.reset({ price: 0 }),
        })
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-end gap-2" noValidate>

            <Controller
                name="price"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid} className="flex-1">
                        <FieldLabel htmlFor={field.name}>Add quick price</FieldLabel>
                        <Input
                            {...field}
                            id={field.name}
                            type="number"
                            min={0}
                            step={0.01}
                            placeholder="e.g. 150"
                            aria-invalid={fieldState.invalid}
                            disabled={mutation.isPending}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            {getErrorMessage(mutation.error) && (
                <p className="text-xs text-destructive mb-1">{getErrorMessage(mutation.error)}</p>
            )}

            <Button type="submit" disabled={mutation.isPending} className="mb-0.5">
                {mutation.isPending ? "Adding…" : "Add"}
            </Button>

        </form>
    )
}