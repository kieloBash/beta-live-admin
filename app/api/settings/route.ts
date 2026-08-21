// app/api/settings/route.ts

import { Role } from "@/app/generated/prisma/client"
import { updateSettingsSchema } from "@/features/settings/schemas/settings.schema"
import { getSettings, updateSettings } from "@/features/settings/services/setting.service"
import { requireRole } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])
        const settings = await getSettings()
        return NextResponse.json({ data: settings }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN])

        const body = await request.json()
        const parsed = updateSettingsSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0].message },
                { status: 400 }
            )
        }

        const settings = await updateSettings(parsed.data)
        return NextResponse.json({ data: settings }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}