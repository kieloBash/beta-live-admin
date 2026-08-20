// features/buyers/components/buyer-form.tsx

"use client"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import axios from "axios"
import { updateBuyerSchema, useUpdateBuyer } from "@/features/buyers"
import type { UpdateBuyerInput, BuyerWithTags } from "@/features/buyers"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"

type Props = {
    buyer: BuyerWithTags
}

export function BuyerForm({ buyer }: Props) {
    const router = useRouter()
    const mutation = useUpdateBuyer(buyer.id)

    const form = useForm<UpdateBuyerInput>({
        resolver: zodResolver(updateBuyerSchema),
        defaultValues: { name: buyer.name },
    })

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
        if (error instanceof Error) return error.message
        return "Something went wrong"
    }

    function onSubmit(data: UpdateBuyerInput) {
        mutation.mutate(data, {
            onSuccess: () => router.push("/admin/buyers"),
        })
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>

            {getErrorMessage(mutation.error) && (
                <div className="px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {getErrorMessage(mutation.error)}
                </div>
            )}

            <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                        <Input
                            {...field}
                            id={field.name}
                            placeholder="Juan dela Cruz"
                            aria-invalid={fieldState.invalid}
                            disabled={mutation.isPending}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={mutation.isPending}>
                    {mutation.isPending ? "Saving…" : "Save changes"}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    disabled={mutation.isPending}
                    onClick={() => router.push("/admin/buyers")}
                >
                    Cancel
                </Button>
            </div>

        </form>
    )
}