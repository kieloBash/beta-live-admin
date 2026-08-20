// app/(protected)/admin/buyer-tags/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { CreateBuyerTagInput } from "@/features/buyer-tags"
import {
    createBuyerTagSchema,
    useBuyerTags,
    useCreateBuyerTag,
    useDeleteBuyerTag,
} from "@/features/buyer-tags"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { ChevronLeftIcon, Trash2Icon } from "lucide-react"
import Link from "next/link"
import { Controller, useForm } from "react-hook-form"

export default function BuyerTagsPage() {
    const { data: tags, isLoading } = useBuyerTags()
    const createMutation = useCreateBuyerTag()
    const deleteMutation = useDeleteBuyerTag()

    const form = useForm<CreateBuyerTagInput>({
        resolver: zodResolver(createBuyerTagSchema),
        defaultValues: { name: "" },
    })

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
        if (error instanceof Error) return error.message
        return "Something went wrong"
    }

    function onSubmit(data: CreateBuyerTagInput) {
        createMutation.mutate(data, {
            onSuccess: () => form.reset(),
        })
    }

    return (
        <div className="px-6 py-10 max-w-xl mx-auto">

            <Link
                href="/admin/buyers"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
                <ChevronLeftIcon className="w-4 h-4" />
                Back to buyers
            </Link>

            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-foreground font-heading">Buyer tags</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Create reusable labels to classify buyers.
                </p>
            </div>

            {/* Create tag form */}
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2 mb-8" noValidate>
                <Controller
                    name="name"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid} className="flex-1">
                            <FieldLabel htmlFor={field.name} className="sr-only">Tag name</FieldLabel>
                            <Input
                                {...field}
                                id={field.name}
                                placeholder="e.g. Frequent Buyer, VIP, Problematic"
                                aria-invalid={fieldState.invalid}
                                disabled={createMutation.isPending}
                            />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
                <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Adding…" : "Add tag"}
                </Button>
            </form>

            {getErrorMessage(createMutation.error) && (
                <div className="mb-4 px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {getErrorMessage(createMutation.error)}
                </div>
            )}

            {isLoading && (
                <p className="text-sm text-muted-foreground">Loading tags…</p>
            )}

            {tags && (
                <div className="border border-border">
                    {tags.length === 0 && (
                        <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                            No tags yet.
                        </p>
                    )}
                    {tags.map((tag) => (
                        <div
                            key={tag.id}
                            className="flex items-center justify-between px-4 py-3 border-b border-border last:border-0"
                        >
                            <span className="text-sm font-medium text-foreground">{tag.name}</span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="text-muted-foreground hover:text-destructive"
                                disabled={deleteMutation.isPending}
                                onClick={() => deleteMutation.mutate(tag.id)}
                                aria-label={`Delete tag ${tag.name}`}
                            >
                                <Trash2Icon className="w-4 h-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            )}

        </div>
    )
}