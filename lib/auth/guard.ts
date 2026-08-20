import { Role } from "@/app/generated/prisma/enums"
import { jwtVerify } from "jose"
import { NextRequest, NextResponse } from "next/server"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET ?? "")

export type JwtPayload = {
    sub: string       // user id
    email: string
    role: Role
    name: string
}

/**
 * Verifies the bearer token in the Authorization header.
 * Returns the decoded payload or throws a 401 NextResponse.
 */
export async function requireAuth(request: NextRequest): Promise<JwtPayload> {
    const authHeader = request.headers.get("Authorization")

    if (!authHeader?.startsWith("Bearer ")) {
        throw NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.slice(7)

    try {
        const { payload } = await jwtVerify(token, JWT_SECRET)
        return payload as unknown as JwtPayload
    } catch {
        throw NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
}

/**
 * Verifies the bearer token AND checks that the user's role is in the
 * allowed list. Throws a 403 NextResponse if the role is not permitted.
 */
export async function requireRole(
    request: NextRequest,
    roles: Role[]
): Promise<JwtPayload> {
    const payload = await requireAuth(request)

    if (!roles.includes(payload.role)) {
        throw NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    return payload
}