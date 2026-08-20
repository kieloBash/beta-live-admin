// features/categories/components/category-form.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type {
    CategoryRow,
    CreateCategoryInput,
    UpdateCategoryInput,
} from "@/features/categories"
import {
    createCategorySchema,
    updateCategorySchema,
    useCreateCategory,
    useUpdateCategory,
} from "@/features/categories"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"

type Props =
    | { mode: "create" }
    | { mode: "edit"; category: CategoryRow }

export function CategoryForm(props: Props) {
    const router = useRouter()
    const isEdit = props.mode === "edit"

    const createMutation = useCreateCategory()
    const updateMutation = useUpdateCategory(isEdit ? props.category.id : "")

    const form = useForm<CreateCategoryInput | UpdateCategoryInput>({
        resolver: zodResolver(isEdit ? updateCategorySchema : createCategorySchema),
        defaultValues: {
            name: isEdit ? props.category.name : "",
        },
    })

    const isPending = createMutation.isPending || updateMutation.isPending
    const mutationError = createMutation.error || updateMutation.error

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
        if (error instanceof Error) return error.message
        return "Something went wrong"
    }

    function onSubmit(data: CreateCategoryInput | UpdateCategoryInput) {
        if (isEdit) {
            updateMutation.mutate(data as UpdateCategoryInput, {
                onSuccess: () => router.push("/admin/catalog"),
            })
        } else {
            createMutation.mutate(data as CreateCategoryInput, {
                onSuccess: () => router.push("/admin/catalog"),
            })
        }
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>

            {getErrorMessage(mutationError) && (
                <div className="px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {getErrorMessage(mutationError)}
                </div>
            )}

            <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Category name</FieldLabel>
                        <Input
                            {...field}
                            id={field.name}
                            placeholder="e.g. Tops, Bottoms, Dresses"
                            aria-invalid={fieldState.invalid}
                            disabled={isPending}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={isPending}>
                    {isPending
                        ? isEdit ? "Saving…" : "Creating…"
                        : isEdit ? "Save changes" : "Create category"}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => router.push("/admin/catalog")}
                >
                    Cancel
                </Button>
            </div>

        </form>
    )
}