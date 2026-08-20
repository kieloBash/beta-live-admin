// app/api/auth/login/route.ts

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

        const { identifier, password } = parsed.data
        const result = await loginUser(identifier, password)

        const response = NextResponse.json({ data: result }, { status: 200 })

        response.cookies.set("auth_token", result.token, {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 8,
            secure: process.env.NODE_ENV === "production",
        })

        return response
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 401 })
    }
}