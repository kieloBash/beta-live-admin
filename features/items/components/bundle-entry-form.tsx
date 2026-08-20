// features/items/components/bundle-entry-form.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useBundlePrices } from "@/features/bundle-prices"
import type { BuyerWithTags } from "@/features/buyers"
import { BuyerSearchInput } from "@/features/buyers/components/buyer-search-input"
import { useCategories } from "@/features/categories"
import type { AddBundleInput } from "@/features/items"
import { addBundleSchema, useAddBundle } from "@/features/items"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"

const PLATFORMS = [
    { value: "SHOPEE", label: "Shopee" },
    { value: "TIKTOK", label: "TikTok" },
    { value: "FACEBOOK", label: "Facebook" },
    { value: "OTHER", label: "Other" },
]

type Props = {
    shiftClaimId: string
    onSuccess?: () => void
}

export function BundleEntryForm({ shiftClaimId, onSuccess }: Props) {
    const mutation = useAddBundle()
    const { data: bundles } = useBundlePrices()
    const { data: categories } = useCategories()
    const [selectedBuyer, setSelectedBuyer] = useState<BuyerWithTags | null>(null)
    const [isPF, setIsPF] = useState(false)
    const [selectedBundleId, setSelectedBundleId] = useState("")

    const selectedBundle = bundles?.find((b) => b.id === selectedBundleId)

    const form = useForm<AddBundleInput>({
        resolver: zodResolver(addBundleSchema),
        defaultValues: {
            bundlePriceId: "",
            categoryIds: [],
            platform: "SHOPEE" as const,
            paymentType: "COD" as const,
            pfDiscount: 0,
            buyerId: "",
            shiftClaimId,
        },
    })

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
        if (error instanceof Error) return error.message
        return "Something went wrong"
    }

    function handleBuyerSelect(buyer: BuyerWithTags) {
        setSelectedBuyer(buyer)
        form.setValue("buyerId", buyer.id)
    }

    function handleBundleSelect(bundleId: string) {
        setSelectedBundleId(bundleId)
        form.setValue("bundlePriceId", bundleId)
        const bundle = bundles?.find((b) => b.id === bundleId)
        if (bundle) {
            form.setValue(
                "categoryIds",
                new Array(bundle.componentPrices.length).fill("")
            )
            form.setValue("pfDiscount", Number(bundle.pfDiscount))
        }
    }

    function onSubmit(data: AddBundleInput) {
        mutation.mutate(data, {
            onSuccess: () => {
                form.reset({
                    bundlePriceId: "",
                    categoryIds: [],
                    platform: data.platform,
                    paymentType: "COD",
                    pfDiscount: 0,
                    buyerId: data.buyerId,
                    shiftClaimId,
                })
                setSelectedBundleId("")
                setIsPF(false)
                onSuccess?.()
            },
        })
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3" noValidate>

            {getErrorMessage(mutation.error) && (
                <div className="px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {getErrorMessage(mutation.error)}
                </div>
            )}

            {/* Buyer */}
            <Field>
                <FieldLabel>Buyer</FieldLabel>
                {selectedBuyer ? (
                    <div className="flex items-center justify-between px-3 py-2 border border-border bg-muted/30">
                        <span className="text-sm font-medium">{selectedBuyer.name}</span>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSelectedBuyer(null)
                                form.setValue("buyerId", "")
                            }}
                        >
                            Change
                        </Button>
                    </div>
                ) : (
                    <BuyerSearchInput
                        onSelect={handleBuyerSelect}
                        placeholder="Search or create buyer…"
                        disabled={mutation.isPending}
                    />
                )}
            </Field>

            {/* Bundle preset */}
            <Field>
                <FieldLabel>Bundle</FieldLabel>
                <div className="flex flex-wrap gap-1.5">
                    {bundles?.map((bundle) => (
                        <Button
                            key={bundle.id}
                            type="button"
                            variant={selectedBundleId === bundle.id ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleBundleSelect(bundle.id)}
                            disabled={mutation.isPending}
                        >
                            {bundle.label}
                        </Button>
                    ))}
                </div>
                {form.formState.errors.bundlePriceId && (
                    <p className="text-xs text-destructive">
                        {form.formState.errors.bundlePriceId.message}
                    </p>
                )}
            </Field>

            {/* Category per component */}
            {selectedBundle && (
                <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
                        Assign categories
                    </p>
                    {selectedBundle.componentPrices.map((price, i) => (
                        <Controller
                            key={i}
                            name={`categoryIds.${i}`}
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor={`cat-${i}`}>
                                        ₱{Number(price).toLocaleString("en-PH")} item
                                    </FieldLabel>
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                        disabled={mutation.isPending}
                                    >
                                        <SelectTrigger id={`cat-${i}`} aria-invalid={fieldState.invalid}>
                                            <SelectValue placeholder="Select category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories?.map((cat) => (
                                                <SelectItem key={cat.id} value={cat.id}>
                                                    {cat.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            )}
                        />
                    ))}

                    {selectedBundle && (
                        <div className="px-3 py-2 bg-muted/30 border border-border text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Bundle total</span>
                                <span className="font-semibold">
                                    ₱{Number(selectedBundle.bundleTotal).toLocaleString("en-PH")}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Platform */}
            <Controller
                name="platform"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel>Platform</FieldLabel>
                        <Select
                            value={field.value}
                            onValueChange={field.onChange}
                            disabled={mutation.isPending}
                        >
                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {PLATFORMS.map((p) => (
                                    <SelectItem key={p.value} value={p.value}>
                                        {p.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            {/* Payment type */}
            <div className="flex gap-2">
                <Button
                    type="button"
                    variant={!isPF ? "default" : "outline"}
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                        setIsPF(false)
                        form.setValue("paymentType", "COD")
                        form.setValue("pfDiscount", 0)
                    }}
                    disabled={mutation.isPending}
                >
                    COD
                </Button>
                <Button
                    type="button"
                    variant={isPF ? "default" : "outline"}
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                        setIsPF(true)
                        form.setValue("paymentType", "PREPAID")
                        if (selectedBundle) {
                            form.setValue("pfDiscount", Number(selectedBundle.pfDiscount))
                        }
                    }}
                    disabled={mutation.isPending}
                >
                    Payment First
                </Button>
            </div>

            {/* PF discount for bundle */}
            {isPF && selectedBundle && (
                <Controller
                    name="pfDiscount"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel>PF discount (bundle)</FieldLabel>
                            <Input
                                {...field}
                                type="number"
                                min={0}
                                step={0.01}
                                aria-invalid={fieldState.invalid}
                                disabled={mutation.isPending}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}

            <Button
                type="submit"
                className="w-full"
                disabled={mutation.isPending || !selectedBundleId}
            >
                {mutation.isPending ? "Adding bundle…" : "Add bundle"}
            </Button>

        </form>
    )
}