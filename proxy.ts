import { NextRequest, NextResponse } from "next/server"
import { jwtVerify } from "jose"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET ?? "")

// Path prefixes that require authentication
const PROTECTED_PREFIXES = ["/admin", "/seller", "/assistant"]

// Where to send unauthenticated users
const LOGIN_PATH = "/login"

// Where to send authenticated users who land on /login
const DEFAULT_AUTHENTICATED_PATH = "/admin/dashboard"

async function getTokenPayload(token: string) {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET)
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

function isProtectedPath(pathname: string): boolean {
    return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl

    const token = getTokenFromRequest(request)
    const payload = token ? await getTokenPayload(token) : null
    const isAuthenticated = payload !== null

    // Authenticated user hitting /login → send to dashboard
    if (isAuthenticated && pathname === LOGIN_PATH) {
        return NextResponse.redirect(new URL(DEFAULT_AUTHENTICATED_PATH, request.url))
    }

    // Unauthenticated user hitting a protected route → send to login
    if (!isAuthenticated && isProtectedPath(pathname)) {
        const loginUrl = new URL(LOGIN_PATH, request.url)
        loginUrl.searchParams.set("redirect", pathname)
        return NextResponse.redirect(loginUrl)
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|api/).*)",
    ],
}