// features/users/components/user-form.tsx

"use client"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import axios from "axios"
import {
    createUserSchema,
    updateUserSchema,
    useCreateUser,
    useUpdateUser,
} from "@/features/users"
import type { CreateUserInput, UpdateUserInput, UserRow } from "@/features/users"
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
import { Switch } from "@/components/ui/switch"

type Props =
    | { mode: "create" }
    | { mode: "edit"; user: UserRow }

export function UserForm(props: Props) {
    const router = useRouter()
    const isEdit = props.mode === "edit"

    const createMutation = useCreateUser()
    const updateMutation = useUpdateUser(isEdit ? props.user.id : "")

    const form = useForm<CreateUserInput | UpdateUserInput>({
        resolver: zodResolver(isEdit ? updateUserSchema : createUserSchema),
        defaultValues: isEdit
            ? {
                name: props.user.name,
                username: props.user.username,
                email: props.user.email,
                role: props.user.role,
                isActive: props.user.isActive,
            }
            : {
                name: "",
                username: "",
                email: "",
                password: "",
                role: "SELLER",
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

    function onSubmit(data: CreateUserInput | UpdateUserInput) {
        if (isEdit) {
            updateMutation.mutate(data as UpdateUserInput, {
                onSuccess: () => router.push("/admin/users"),
            })
        } else {
            createMutation.mutate(data as CreateUserInput, {
                onSuccess: () => router.push("/admin/users"),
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
                        <FieldLabel htmlFor={field.name}>Full name</FieldLabel>
                        <Input
                            {...field}
                            id={field.name}
                            placeholder="Juan dela Cruz"
                            aria-invalid={fieldState.invalid}
                            disabled={isPending}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            <Controller
                name="username"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Username</FieldLabel>
                        <Input
                            {...field}
                            id={field.name}
                            placeholder="juandelacruz"
                            aria-invalid={fieldState.invalid}
                            disabled={isPending}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                        <Input
                            {...field}
                            id={field.name}
                            type="email"
                            placeholder="juan@example.com"
                            aria-invalid={fieldState.invalid}
                            disabled={isPending}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            {!isEdit && (
                <Controller
                    name={"password" as keyof CreateUserInput}
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                            <Input
                                {...field}
                                id={field.name}
                                type="password"
                                placeholder="••••••••"
                                aria-invalid={fieldState.invalid}
                                disabled={isPending}
                            />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}

            <Controller
                name="role"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="role">Role</FieldLabel>
                        <Select
                            name={field.name}
                            value={field.value}
                            onValueChange={field.onChange}
                            disabled={isPending}
                        >
                            <SelectTrigger id="role" aria-invalid={fieldState.invalid}>
                                <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ADMIN">Admin</SelectItem>
                                <SelectItem value="SELLER">Seller</SelectItem>
                                <SelectItem value="ASSISTANT_OWNER">Assistant Owner</SelectItem>
                            </SelectContent>
                        </Select>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            {isEdit && (
                <Controller
                    name={"isActive" as keyof UpdateUserInput}
                    control={form.control}
                    render={({ field }) => (
                        <Field orientation="horizontal">
                            <div className="flex-1">
                                <FieldLabel htmlFor="isActive">Active account</FieldLabel>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Inactive accounts cannot log in
                                </p>
                            </div>
                            <Switch
                                id="isActive"
                                checked={field.value as boolean}
                                onCheckedChange={field.onChange}
                                disabled={isPending}
                            />
                        </Field>
                    )}
                />
            )}

            {isEdit && (
                <Controller
                    name={"dailyRate" as keyof UpdateUserInput}
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="dailyRate">Daily rate (₱)</FieldLabel>
                            <p className="text-xs text-muted-foreground mb-1.5">
                                Base pay per shift claimed. Leave blank for no base pay.
                            </p>
                            <Input
                                {...field}
                                id="dailyRate"
                                type="number"
                                min={0}
                                step={1}
                                placeholder="e.g. 200"
                                aria-invalid={fieldState.invalid}
                                disabled={isPending}
                                value={field.value === null || field.value === undefined ? "" : String(field.value)}
                                onChange={(e) => {
                                    const val = e.target.value
                                    field.onChange(val === "" ? null : parseFloat(val))
                                }}
                            />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}

            {isEdit && (
                <Controller
                    name={"commissionRate" as keyof UpdateUserInput}
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="commissionRate">Commission rate</FieldLabel>
                            <p className="text-xs text-muted-foreground mb-1.5">
                                Enter as a decimal (e.g. 0.05 = 5%). Leave blank for no commission.
                            </p>
                            <Input
                                {...field}
                                id="commissionRate"
                                type="number"
                                min={0}
                                max={1}
                                step={0.01}
                                placeholder="e.g. 0.05"
                                aria-invalid={fieldState.invalid}
                                disabled={isPending}
                                value={field.value === null || field.value === undefined ? "" : String(field.value)}
                                onChange={(e) => {
                                    const val = e.target.value
                                    field.onChange(val === "" ? null : parseFloat(val))
                                }}
                            />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}

            <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={isPending}>
                    {isPending
                        ? isEdit ? "Saving…" : "Creating…"
                        : isEdit ? "Save changes" : "Create user"}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => router.push("/admin/users")}
                >
                    Cancel
                </Button>
            </div>

        </form>
    )
}