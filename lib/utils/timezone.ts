// lib/utils/timezone.ts

import { ShiftType } from "@/app/generated/prisma/enums"

const MANILA_OFFSET_MS = 8 * 60 * 60 * 1000 // UTC+8, no DST

// Shift windows in 24-hour Manila time (configurable via env)
const MORNING_START = parseInt(process.env.MORNING_START ?? "5")
const MORNING_END = parseInt(process.env.MORNING_END ?? "10")
const AFTERNOON_START = parseInt(process.env.AFTERNOON_START ?? "11")
const AFTERNOON_END = parseInt(process.env.AFTERNOON_END ?? "17")
const EVENING_START = parseInt(process.env.EVENING_START ?? "18")
const EVENING_END = parseInt(process.env.EVENING_END ?? "24")

/**
 * Returns the current Manila time from a UTC date.
 */
export function toManilaTime(date: Date): Date {
    return new Date(date.getTime() + MANILA_OFFSET_MS)
}

/**
 * Returns the Manila calendar date as a Date object (midnight UTC of that day).
 * Used for storing @db.Date values.
 */
export function manilaBusinessDate(date: Date): Date {
    const manila = toManilaTime(date)
    return new Date(
        Date.UTC(manila.getUTCFullYear(), manila.getUTCMonth(), manila.getUTCDate())
    )
}

/**
 * Returns the Manila hour (0-23) for a given UTC date.
 */
export function getManilaHour(date: Date): number {
    return toManilaTime(date).getUTCHours()
}

/**
 * Classifies a UTC timestamp into a ShiftType based on Manila time.
 * Returns null if outside all shift windows.
 */
export function determineCurrentShiftType(date: Date): ShiftType | null {
    const hour = getManilaHour(date)

    if (hour >= MORNING_START && hour < MORNING_END) return ShiftType.MORNING
    if (hour >= AFTERNOON_START && hour < AFTERNOON_END) return ShiftType.AFTERNOON
    if (hour >= EVENING_START && hour < EVENING_END) return ShiftType.EVENING

    return null
}

/**
 * Returns [start, end) UTC bounds for a full Manila calendar day.
 * Used by report queries to scope to one business day.
 */
export function manilaDayRangeUtc(date: Date): [Date, Date] {
    const businessDate = manilaBusinessDate(date)
    const start = new Date(businessDate.getTime() - MANILA_OFFSET_MS)
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000)
    return [start, end]
}

/**
 * Returns true if a shift date is older than 7 days from today (Manila time).
 * Used for auto-completing stale shift blocks.
 */
export function isShiftExpired(shiftDate: Date): boolean {
    const todayManila = manilaBusinessDate(new Date())
    const shiftManila = manilaBusinessDate(shiftDate)
    const diffMs = todayManila.getTime() - shiftManila.getTime()
    const diffDays = diffMs / (1000 * 60 * 60 * 24)
    return diffDays > 7
}

/**
 * Returns the Monday of the week containing the given date (Manila time).
 */
export function getWeekStart(date: Date): Date {
    const manila = toManilaTime(date)
    const day = manila.getUTCDay() // 0 = Sunday
    const diff = day === 0 ? -6 : 1 - day // adjust to Monday
    const monday = new Date(manila)
    monday.setUTCDate(manila.getUTCDate() + diff)
    return new Date(
        Date.UTC(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate())
    )
}

/**
 * Returns an array of 7 Date objects (Mon–Sun) for the week of the given date.
 */
export function getWeekDays(date: Date): Date[] {
    const monday = getWeekStart(date)
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(monday)
        d.setUTCDate(monday.getUTCDate() + i)
        return d
    })
}

/**
 * Formats a Date as a Manila business date string (YYYY-MM-DD).
 */
export function formatBusinessDate(date: Date): string {
    const d = manilaBusinessDate(date)
    return d.toISOString().split("T")[0]
}