// features/users/components/change-password-form.tsx

"use client"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { changePasswordSchema, useChangePassword } from "@/features/users"
import type { ChangePasswordInput } from "@/features/users"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"

type Props = {
    userId: string
}

export function ChangePasswordForm({ userId }: Props) {
    const mutation = useChangePassword(userId)

    const form = useForm<ChangePasswordInput>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    })

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
        if (error instanceof Error) return error.message
        return "Something went wrong"
    }

    function onSubmit(data: ChangePasswordInput) {
        mutation.mutate(data, {
            onSuccess: () => form.reset(),
        })
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>

            {mutation.isSuccess && (
                <div className="px-3 py-2 bg-green-50 border border-green-200 text-green-700 text-sm">
                    Password updated successfully.
                </div>
            )}

            {getErrorMessage(mutation.error) && (
                <div className="px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {getErrorMessage(mutation.error)}
                </div>
            )}

            <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>New password</FieldLabel>
                        <Input
                            {...field}
                            id={field.name}
                            type="password"
                            placeholder="••••••••"
                            aria-invalid={fieldState.invalid}
                            disabled={mutation.isPending}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            <Controller
                name="confirmPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Confirm new password</FieldLabel>
                        <Input
                            {...field}
                            id={field.name}
                            type="password"
                            placeholder="••••••••"
                            aria-invalid={fieldState.invalid}
                            disabled={mutation.isPending}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            <Button type="submit" variant="outline" disabled={mutation.isPending}>
                {mutation.isPending ? "Updating…" : "Update password"}
            </Button>

        </form>
    )
}