import bcrypt from "bcryptjs"
import { SignJWT } from "jose"
import prisma from "@/lib/prisma"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET ?? "")
const JWT_EXPIRY = "8h"

export type SafeUser = {
    id: string
    name: string
    email: string
    role: string
}

export type LoginResult = {
    token: string
    user: SafeUser
}

export async function loginUser(
    email: string,
    password: string
): Promise<LoginResult> {
    const user = await prisma.user.findUnique({ where: { email } })

    if (!user) {
        throw new Error("Invalid email or password")
    }

    if (!user.isActive) {
        throw new Error("Account is deactivated")
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash)

    if (!passwordMatch) {
        throw new Error("Invalid email or password")
    }

    const token = await new SignJWT({
        sub: user.id,
        email: user.email,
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
            email: user.email,
            role: user.role,
        },
    }
}