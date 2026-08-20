import { NextRequest, NextResponse } from "next/server"
import { loginUser } from "@/lib/services/auth.service"
import { loginSchema } from "@/features/auth"

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const parsed = loginSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const { email, password } = parsed.data
        const result = await loginUser(email, password)

        const response = NextResponse.json({ data: result }, { status: 200 })

        // Set HTTP-only cookie so middleware can read it on redirect
        response.cookies.set("auth_token", result.token, {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 8, // 8 hours, matching JWT expiry
            secure: process.env.NODE_ENV === "production",
        })

        return response
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 401 })
    }
}