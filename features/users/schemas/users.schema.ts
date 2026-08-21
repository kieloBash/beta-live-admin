// features/users/schemas/users.schema.ts

import { z } from "zod"

export const createUserSchema = z.object({
    name: z.string().min(1, "Name is required"),
    username: z
        .string()
        .min(3, "Username must be at least 3 characters")
        .max(32, "Username must be at most 32 characters")
        .regex(
            /^[a-z0-9_]+$/,
            "Username may only contain lowercase letters, numbers, and underscores"
        ),
    email: z
        .string()
        .min(1, "Email is required")
        .email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: z.enum(["ADMIN", "SELLER", "ASSISTANT_OWNER"]),
})

export const updateUserSchema = z.object({
    name: z.string().min(1, "Name is required"),
    username: z
        .string()
        .min(3, "Username must be at least 3 characters")
        .max(32, "Username must be at most 32 characters")
        .regex(
            /^[a-z0-9_]+$/,
            "Username may only contain lowercase letters, numbers, and underscores"
        ),
    email: z
        .string()
        .min(1, "Email is required")
        .email("Enter a valid email address"),
    role: z.enum(["ADMIN", "SELLER", "ASSISTANT_OWNER"]),
    isActive: z.boolean(),
    commissionRate: z.number().min(0).max(1).nullable().optional(),
    dailyRate: z.number().min(0).nullable().optional(),
})

export const changePasswordSchema = z
    .object({
        password: z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string().min(1, "Please confirm the password"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    })

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>