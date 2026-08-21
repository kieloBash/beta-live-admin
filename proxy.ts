// middleware.ts

import { jwtVerify } from "jose"
import { NextRequest, NextResponse } from "next/server"

const JWT_SECRET_KEY = () => {
    const secret = process.env.JWT_SECRET
    if (!secret) throw new Error("JWT_SECRET is not set")
    return new TextEncoder().encode(secret)
}

// Protected path prefixes and which roles can access them
const PROTECTED_ROUTES: { prefix: string; roles: string[] }[] = [
    { prefix: "/admin", roles: ["ADMIN"] },
    { prefix: "/seller", roles: ["SELLER"] },
    { prefix: "/assistant", roles: ["ASSISTANT_OWNER"] },
]

// Default landing page per role
const ROLE_DEFAULTS: Record<string, string> = {
    ADMIN: "/admin/dashboard",
    SELLER: "/seller/live",
    ASSISTANT_OWNER: "/assistant/shifts",
}

const LOGIN_PATH = "/login"

async function getTokenPayload(token: string) {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET_KEY())
        return payload
    } catch {
        return null
    }
}

function getTokenFromRequest(request: NextRequest): string | null {
    const cookie = request.cookies.get("auth_token")
    if (cookie?.value) return cookie.value
    return null
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl

    const token = getTokenFromRequest(request)
    const payload = token ? await getTokenPayload(token) : null
    const isAuthenticated = payload !== null
    const role = (payload?.role as string) ?? null

    // Authenticated user hitting /login → redirect to their home
    if (isAuthenticated && pathname === LOGIN_PATH) {
        const dest = ROLE_DEFAULTS[role] ?? "/login"
        return NextResponse.redirect(new URL(dest, request.url))
    }

    // Check if path is protected and whether the user has access
    const matchedRoute = PROTECTED_ROUTES.find((r) =>
        pathname.startsWith(r.prefix)
    )

    if (matchedRoute) {
        // Not authenticated → send to login
        if (!isAuthenticated) {
            const loginUrl = new URL(LOGIN_PATH, request.url)
            loginUrl.searchParams.set("redirect", pathname)
            return NextResponse.redirect(loginUrl)
        }

        // Wrong role → redirect to their own home
        if (!matchedRoute.roles.includes(role)) {
            const dest = ROLE_DEFAULTS[role] ?? LOGIN_PATH
            return NextResponse.redirect(new URL(dest, request.url))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
}