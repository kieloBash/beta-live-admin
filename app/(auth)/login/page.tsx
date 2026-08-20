// app/(auth)/login/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { LoginInput } from "@/features/auth"
import { loginSchema, useLogin } from "@/features/auth"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { Controller, useForm } from "react-hook-form"

export default function LoginPage() {
    const { mutate: login, isPending, error } = useLogin()

    const form = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            identifier: "",
            password: "",
        },
    })

    function onSubmit(data: LoginInput) {
        login(data)
    }

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error)) {
            return error.response?.data?.error ?? "Login failed"
        }
        if (error instanceof Error) return error.message
        return "Login failed"
    }

    const serverError = getErrorMessage(error)

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
            <div className="w-full max-w-sm">

                {/* Header */}
                <div className="mb-8">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2 font-heading">
                        LiveAdmin
                    </p>
                    <h1 className="text-2xl font-semibold text-foreground font-heading">
                        Sign in to your account
                    </h1>
                </div>

                {/* Server error */}
                {serverError && (
                    <div className="mb-4 px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                        {serverError}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>

                    <Controller
                        name="identifier"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Email or username</FieldLabel>
                                <Input
                                    {...field}
                                    id={field.name}
                                    type="text"
                                    autoComplete="username"
                                    placeholder="you@example.com or johndoe"
                                    aria-invalid={fieldState.invalid}
                                    disabled={isPending}
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    <Controller
                        name="password"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                                <Input
                                    {...field}
                                    id={field.name}
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    aria-invalid={fieldState.invalid}
                                    disabled={isPending}
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    <Button type="submit" className="w-full" disabled={isPending}>
                        {isPending ? "Signing in…" : "Sign in"}
                    </Button>

                </form>
            </div>
        </div>
    )
}