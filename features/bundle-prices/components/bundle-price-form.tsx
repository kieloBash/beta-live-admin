// features/bundle-prices/components/bundle-price-form.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type {
    BundlePriceRow,
    CreateBundlePriceInput,
} from "@/features/bundle-prices"
import {
    createBundlePriceSchema,
    updateBundlePriceSchema,
    useCreateBundlePrice,
    useUpdateBundlePrice,
} from "@/features/bundle-prices"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { PlusIcon, Trash2Icon } from "lucide-react"
import { useRouter } from "next/navigation"
import { Controller, useFieldArray, useForm } from "react-hook-form"

type Props =
    | { mode: "create" }
    | { mode: "edit"; bundle: BundlePriceRow }

export function BundlePriceForm(props: Props) {
    const router = useRouter()
    const isEdit = props.mode === "edit"

    const createMutation = useCreateBundlePrice()
    const updateMutation = useUpdateBundlePrice(isEdit ? props.bundle.id : "")

    const form = useForm<CreateBundlePriceInput>({
        resolver: zodResolver(isEdit ? updateBundlePriceSchema : createBundlePriceSchema),
        defaultValues: isEdit
            ? {
                componentPrices: props.bundle.componentPrices.map(Number),
                bundleTotal: Number(props.bundle.bundleTotal),
                pfDiscount: Number(props.bundle.pfDiscount),
            }
            : {
                componentPrices: [0, 0],
                bundleTotal: 0,
                pfDiscount: 0,
            },
    })

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        // @ts-expect-error — useFieldArray expects object arrays; we use a number array
        name: "componentPrices",
    })

    const componentPrices = form.watch("componentPrices") ?? []
    const naturalTotal = componentPrices.reduce((sum, p) => sum + (Number(p) || 0), 0)

    const isPending = createMutation.isPending || updateMutation.isPending
    const mutationError = createMutation.error || updateMutation.error

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
        if (error instanceof Error) return error.message
        return "Something went wrong"
    }

    function onSubmit(data: CreateBundlePriceInput) {
        if (isEdit) {
            updateMutation.mutate(data, {
                onSuccess: () => router.push("/admin/catalog/bundles"),
            })
        } else {
            createMutation.mutate(data, {
                onSuccess: () => router.push("/admin/catalog/bundles"),
            })
        }
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>

            {getErrorMessage(mutationError) && (
                <div className="px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {getErrorMessage(mutationError)}
                </div>
            )}

            {/* Component prices */}
            <div className="space-y-3">
                <div>
                    <p className="text-sm font-medium text-foreground">Component prices</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        The individual prices that make up this bundle (minimum 2).
                    </p>
                </div>

                {fields.map((field, index) => (
                    <Controller
                        key={field.id}
                        name={`componentPrices.${index}`}
                        control={form.control}
                        render={({ field: controllerField, fieldState }) => (
                            <Field
                                orientation="horizontal"
                                data-invalid={fieldState.invalid}
                            >
                                <div className="flex-1 flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground w-5">{index + 1}.</span>
                                    <div className="flex-1">
                                        <Input
                                            {...controllerField}
                                            id={`componentPrices-${index}`}
                                            type="number"
                                            min={0}
                                            step={0.01}
                                            placeholder="e.g. 259"
                                            aria-invalid={fieldState.invalid}
                                            disabled={isPending}
                                            onChange={(e) =>
                                                controllerField.onChange(parseFloat(e.target.value) || 0)
                                            }
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </div>
                                </div>
                                {fields.length > 2 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="text-muted-foreground hover:text-destructive shrink-0"
                                        onClick={() => remove(index)}
                                        disabled={isPending}
                                        aria-label={`Remove price ${index + 1}`}
                                    >
                                        <Trash2Icon className="h-4 w-4" />
                                    </Button>
                                )}
                            </Field>
                        )}
                    />
                ))}

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append(0 as unknown as never)}
                    disabled={isPending}
                >
                    <PlusIcon className="h-4 w-4 mr-1" />
                    Add price
                </Button>

                {/* Natural total preview */}
                {naturalTotal > 0 && (
                    <p className="text-xs text-muted-foreground">
                        Natural total:{" "}
                        <span className="font-medium text-foreground">
                            ₱{naturalTotal.toLocaleString("en-PH")}
                        </span>
                    </p>
                )}
            </div>

            {/* Bundle total */}
            <Controller
                name="bundleTotal"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Bundle total (discounted price)</FieldLabel>
                        <Input
                            {...field}
                            id={field.name}
                            type="number"
                            min={0}
                            step={0.01}
                            placeholder="e.g. 499"
                            aria-invalid={fieldState.invalid}
                            disabled={isPending}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            {/* PF discount */}
            <Controller
                name="pfDiscount"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Payment First (PF) discount</FieldLabel>
                        <p className="text-xs text-muted-foreground mb-1.5">
                            Applied to the bundle total when the buyer pays via Payment First.
                            Seller can override at sale time.
                        </p>
                        <Input
                            {...field}
                            id={field.name}
                            type="number"
                            min={0}
                            step={0.01}
                            placeholder="e.g. 50"
                            aria-invalid={fieldState.invalid}
                            disabled={isPending}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={isPending}>
                    {isPending
                        ? isEdit ? "Saving…" : "Creating…"
                        : isEdit ? "Save changes" : "Create bundle"}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => router.push("/admin/catalog/bundles")}
                >
                    Cancel
                </Button>
            </div>

        </form>
    )
}