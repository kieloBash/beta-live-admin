// features/users/services/user.service.ts

import bcrypt from "bcryptjs"
import prisma from "@/lib/prisma"
import type { CreateUserInput, UpdateUserInput } from "@/features/users/schemas/users.schema"

const USER_SELECT = {
    id: true,
    name: true,
    username: true,
    email: true,
    role: true,
    isActive: true,
    commissionRate: true,
    dailyRate: true,
    createdAt: true,
} as const

export async function getUsers() {
    return prisma.user.findMany({
        select: USER_SELECT,
        orderBy: { createdAt: "desc" },
    })
}

export async function getUserById(id: string) {
    const user = await prisma.user.findUnique({
        where: { id },
        select: USER_SELECT,
    })

    if (!user) throw new Error("User not found")
    return user
}

export async function createUser(input: CreateUserInput) {
    const existingEmail = await prisma.user.findUnique({
        where: { email: input.email },
    })
    if (existingEmail) throw new Error("A user with this email already exists")

    const existingUsername = await prisma.user.findUnique({
        where: { username: input.username },
    })
    if (existingUsername) throw new Error("A user with this username already exists")

    const passwordHash = await bcrypt.hash(input.password, 12)

    return prisma.user.create({
        data: {
            name: input.name,
            username: input.username,
            email: input.email,
            passwordHash,
            role: input.role,
            isActive: true,
        },
        select: USER_SELECT,
    })
}

export async function updateUser(id: string, input: UpdateUserInput) {
    const existing = await prisma.user.findUnique({ where: { id } })
    if (!existing) throw new Error("User not found")

    const emailConflict = await prisma.user.findFirst({
        where: { email: input.email, NOT: { id } },
    })
    if (emailConflict) throw new Error("A user with this email already exists")

    const usernameConflict = await prisma.user.findFirst({
        where: { username: input.username, NOT: { id } },
    })
    if (usernameConflict) throw new Error("A user with this username already exists")

    return prisma.user.update({
        where: { id },
        data: {
            name: input.name,
            username: input.username,
            email: input.email,
            role: input.role,
            isActive: input.isActive,
            ...(input.commissionRate !== undefined && { commissionRate: input.commissionRate }),
            ...(input.dailyRate !== undefined && { dailyRate: input.dailyRate }),
        },
        select: USER_SELECT,
    })
}

export async function changeUserPassword(id: string, password: string) {
    const existing = await prisma.user.findUnique({ where: { id } })
    if (!existing) throw new Error("User not found")

    const passwordHash = await bcrypt.hash(password, 12)

    await prisma.user.update({
        where: { id },
        data: { passwordHash },
    })
}