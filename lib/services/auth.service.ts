// lib/services/auth.service.ts

import bcrypt from "bcryptjs"
import { SignJWT } from "jose"
import prisma from "@/lib/prisma"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET ?? "")
const JWT_EXPIRY = "8h"

export type SafeUser = {
    id: string
    name: string
    username: string
    email: string
    role: string
}

export type LoginResult = {
    token: string
    user: SafeUser
}

export async function loginUser(
    identifier: string,
    password: string
): Promise<LoginResult> {
    // Find user by email or username
    const user = await prisma.user.findFirst({
        where: {
            OR: [
                { email: identifier },
                { username: identifier },
            ],
        },
    })

    if (!user) {
        throw new Error("Invalid credentials")
    }

    if (!user.isActive) {
        throw new Error("Account is deactivated")
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash)

    if (!passwordMatch) {
        throw new Error("Invalid credentials")
    }

    const token = await new SignJWT({
        sub: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        name: user.name,
    })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime(JWT_EXPIRY)
        .setIssuedAt()
        .sign(JWT_SECRET)

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            username: user.username,
            email: user.email,
            role: user.role,
        },
    }
}