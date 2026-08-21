// features/items/services/aging.service.ts

import { getSettings } from "@/features/settings/services/setting.service"
import prisma from "@/lib/prisma"

export type AgingItem = {
    id: string
    name: string
    status: string
    createdAt: Date
    daysAging: number
    shiftClaim: {
        seller: { id: string; name: string }
        shift: { date: Date; shiftType: string }
    }
    category: { name: string }
}

/**
 * Returns items in COMPLETED status older than aging_alert_days setting.
 * These are items pending reconciliation that have been waiting too long.
 */
export async function getAgingItems(): Promise<AgingItem[]> {
    const settings = await getSettings()
    const thresholdDays = settings.aging_alert_days

    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - thresholdDays)

    const items = await prisma.item.findMany({
        where: {
            status: "COMPLETED",
            createdAt: { lt: cutoff },
        },
        select: {
            id: true,
            name: true,
            status: true,
            createdAt: true,
            category: { select: { name: true } },
            shiftClaim: {
                select: {
                    seller: { select: { id: true, name: true } },
                    shift: { select: { date: true, shiftType: true } },
                },
            },
        },
        orderBy: { createdAt: "asc" },
    })

    return items.map((item) => {
        const diffMs = Date.now() - new Date(item.createdAt).getTime()
        const daysAging = Math.floor(diffMs / (1000 * 60 * 60 * 24))
        return { ...item, daysAging }
    })
}

export async function getAgingCount(): Promise<number> {
    const settings = await getSettings()
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - settings.aging_alert_days)

    return prisma.item.count({
        where: { status: "COMPLETED", createdAt: { lt: cutoff } },
    })
}