// features/items/components/item-entry-form.tsx

"use client"

import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { addItemSchema, useAddItem } from "@/features/items"
import { useCategories } from "@/features/categories"
import { BuyerSearchInput } from "@/features/buyers/components/buyer-search-input"
import type { AddItemInput } from "@/features/items"
import type { BuyerWithTags } from "@/features/buyers"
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

export function ItemEntryForm({ shiftClaimId, onSuccess }: Props) {
    const mutation = useAddItem()
    const { data: categories } = useCategories()
    const [selectedBuyer, setSelectedBuyer] = useState<BuyerWithTags | null>(null)
    const [isPF, setIsPF] = useState(false)

    const form = useForm<AddItemInput>({
        resolver: zodResolver(addItemSchema),
        defaultValues: {
            categoryId: "",
            price: 0,
            platform: "SHOPEE" as const,
            paymentType: "COD" as const,
            discountAmount: 0,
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

    function handleCategorySelect(categoryId: string) {
        form.setValue("categoryId", categoryId)
        // Auto-fill price from first quick price if available
        const cat = categories?.find((c) => c.id === categoryId)
        if (cat?.quickPrices[0]) {
            form.setValue("price", Number(cat.quickPrices[0].price))
        }
    }

    function onSubmit(data: AddItemInput) {
        mutation.mutate(data, {
            onSuccess: () => {
                form.reset({
                    categoryId: "",
                    price: 0,
                    platform: data.platform,
                    paymentType: "COD",
                    discountAmount: 0,
                    buyerId: data.buyerId,
                    shiftClaimId,
                })
                setIsPF(false)
                onSuccess?.()
            },
        })
    }

    const selectedCategory = categories?.find(
        (c) => c.id === form.watch("categoryId")
    )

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
                    <div className="space-y-1">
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
                        {selectedBuyer.isBlocked && (
                            <div className="px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-xs">
                                ⚠️ This buyer is blocked. Proceed with caution.
                            </div>
                        )}
                    </div>
                ) : (
                    <BuyerSearchInput
                        onSelect={handleBuyerSelect}
                        placeholder="Search or create buyer…"
                        disabled={mutation.isPending}
                    />
                )}
                {form.formState.errors.buyerId && (
                    <p className="text-xs text-destructive">
                        {form.formState.errors.buyerId.message}
                    </p>
                )}
            </Field>

            {/* Category */}
            <Controller
                name="categoryId"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel>Category</FieldLabel>
                        <Select
                            value={field.value}
                            onValueChange={(e) => handleCategorySelect(e!)}
                            disabled={mutation.isPending}
                        >
                            <SelectTrigger aria-invalid={fieldState.invalid}>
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

            {/* Quick price buttons */}
            {selectedCategory && selectedCategory.quickPrices.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {selectedCategory.quickPrices.map((qp) => (
                        <Button
                            key={qp.id}
                            type="button"
                            variant={
                                form.watch("price") === Number(qp.price) ? "default" : "outline"
                            }
                            size="sm"
                            onClick={() => form.setValue("price", Number(qp.price))}
                            disabled={mutation.isPending}
                        >
                            ₱{Number(qp.price).toLocaleString("en-PH")}
                        </Button>
                    ))}
                </div>
            )}

            {/* Price */}
            <Controller
                name="price"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel>Price</FieldLabel>
                        <Input
                            {...field}
                            type="number"
                            min={0}
                            step={0.01}
                            placeholder="0"
                            aria-invalid={fieldState.invalid}
                            disabled={mutation.isPending}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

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
                        form.setValue("discountAmount", 0)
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
                    }}
                    disabled={mutation.isPending}
                >
                    Payment First
                </Button>
            </div>

            {/* PF discount — only shown when PF selected */}
            {isPF && (
                <Controller
                    name="discountAmount"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel>PF discount amount</FieldLabel>
                            <Input
                                {...field}
                                type="number"
                                min={0}
                                step={0.01}
                                placeholder="50"
                                aria-invalid={fieldState.invalid}
                                disabled={mutation.isPending}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}

            {/* Notes */}
            <Controller
                name="notes"
                control={form.control}
                render={({ field }) => (
                    <Field>
                        <FieldLabel htmlFor={field.name}>Notes (optional)</FieldLabel>
                        <Input
                            {...field}
                            id={field.name}
                            placeholder="e.g. buyer said will pay tomorrow"
                            disabled={mutation.isPending}
                        />
                    </Field>
                )}
            />

            {/* Photo placeholder */}
            <Button
                type="button"
                variant="outline"
                size="sm"
                disabled
                className="w-full text-muted-foreground border-dashed"
            >
                📷 Add photo (coming soon)
            </Button>

            <Button
                type="submit"
                className="w-full"
                disabled={mutation.isPending}
            >
                {mutation.isPending ? "Adding…" : "Add item"}
            </Button>

        </form>
    )
}