// app/(protected)/admin/shifts/create/page.tsx

"use client"

import { Button } from "@/components/ui/button"
import { useBulkCreateShifts } from "@/features/shifts"
import { useUsers } from "@/features/users"
import { cn } from "@/lib/utils"
import { formatBusinessDate, getWeekDays } from "@/lib/utils/timezone"
import axios from "axios"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

const SHIFT_TYPES = ["MORNING", "AFTERNOON", "EVENING"] as const
const SHIFT_TYPE_LABELS = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
}
const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

type BlockState = {
    checked: boolean
    assignedSellerId: string
}

type GridState = Record<string, BlockState> // key: "YYYY-MM-DD_SHIFTTYPE"

export default function CreateShiftsPage() {
    const router = useRouter()
    const [weekAnchor, setWeekAnchor] = useState(new Date())
    const weekDays = getWeekDays(weekAnchor)

    const { data: users } = useUsers()
    const sellers = users?.filter((u) => u.role === "SELLER" && u.isActive) ?? []

    const mutation = useBulkCreateShifts()

    // Initialize grid state
    const [grid, setGrid] = useState<GridState>(() => {
        const initial: GridState = {}
        for (const day of weekDays) {
            for (const shiftType of SHIFT_TYPES) {
                const key = `${formatBusinessDate(day)}_${shiftType}`
                initial[key] = { checked: false, assignedSellerId: "" }
            }
        }
        return initial
    })

    function getKey(day: Date, shiftType: string) {
        return `${formatBusinessDate(day)}_${shiftType}`
    }

    function toggleBlock(key: string) {
        setGrid((prev) => ({
            ...prev,
            [key]: { ...prev[key], checked: !prev[key].checked },
        }))
    }

    function setSeller(key: string, sellerId: string) {
        setGrid((prev) => ({
            ...prev,
            [key]: { ...prev[key], assignedSellerId: sellerId },
        }))
    }

    function prevWeek() {
        const d = new Date(weekAnchor)
        d.setUTCDate(d.getUTCDate() - 7)
        setWeekAnchor(d)
        setGrid(() => {
            const newDays = getWeekDays(d)
            const initial: GridState = {}
            for (const day of newDays) {
                for (const shiftType of SHIFT_TYPES) {
                    const key = `${formatBusinessDate(day)}_${shiftType}`
                    initial[key] = { checked: false, assignedSellerId: "" }
                }
            }
            return initial
        })
    }

    function nextWeek() {
        const d = new Date(weekAnchor)
        d.setUTCDate(d.getUTCDate() + 7)
        setWeekAnchor(d)
        setGrid(() => {
            const newDays = getWeekDays(d)
            const initial: GridState = {}
            for (const day of newDays) {
                for (const shiftType of SHIFT_TYPES) {
                    const key = `${formatBusinessDate(day)}_${shiftType}`
                    initial[key] = { checked: false, assignedSellerId: "" }
                }
            }
            return initial
        })
    }

    function handleSubmit() {
        const blocks = Object.entries(grid)
            .filter(([, block]) => block.checked)
            .map(([key, block]) => {
                const [date, shiftType] = key.split("_")
                return {
                    date,
                    shiftType: shiftType as "MORNING" | "AFTERNOON" | "EVENING",
                    assignedSellerId: block.assignedSellerId || null,
                }
            })

        if (blocks.length === 0) return

        mutation.mutate(
            { blocks },
            { onSuccess: () => router.push("/admin/shifts") }
        )
    }

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
        if (error instanceof Error) return error.message
        return "Something went wrong"
    }

    const checkedCount = Object.values(grid).filter((b) => b.checked).length

    const weekLabel = `${weekDays[0].toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
    })} – ${weekDays[6].toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
    })}`

    return (
        <div className="px-6 py-10 max-w-7xl mx-auto">

            <Link
                href="/admin/shifts"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
                <ChevronLeftIcon className="w-4 h-4" />
                Back to shifts
            </Link>

            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-foreground font-heading">
                    Create shift blocks
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Check the blocks you want to create and optionally assign a seller to each.
                </p>
            </div>

            {/* Week navigator */}
            <div className="flex items-center gap-3 mb-6">
                <Button variant="outline" size="icon" onClick={prevWeek} type="button">
                    <ChevronLeftIcon className="w-4 h-4" />
                </Button>
                <span className="text-sm font-medium text-foreground min-w-[200px] text-center">
                    {weekLabel}
                </span>
                <Button variant="outline" size="icon" onClick={nextWeek} type="button">
                    <ChevronRightIcon className="w-4 h-4" />
                </Button>
            </div>

            {getErrorMessage(mutation.error) && (
                <div className="mb-4 px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {getErrorMessage(mutation.error)}
                </div>
            )}

            {/* Grid */}
            <div className="overflow-x-auto mb-6">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr>
                            <th className="w-28 px-3 py-2 text-left text-muted-foreground font-medium border border-border bg-muted/50">
                                Shift
                            </th>
                            {weekDays.map((day, i) => (
                                <th
                                    key={i}
                                    className="px-2 py-2 text-center font-medium border border-border bg-muted/50 text-muted-foreground min-w-[140px]"
                                >
                                    <div>{DAY_LABELS[i]}</div>
                                    <div className="text-xs font-normal">
                                        {day.toLocaleDateString("en-PH", {
                                            month: "short",
                                            day: "numeric",
                                        })}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {SHIFT_TYPES.map((shiftType) => (
                            <tr key={shiftType}>
                                <td className="px-3 py-2 font-medium text-foreground border border-border bg-muted/30">
                                    {SHIFT_TYPE_LABELS[shiftType]}
                                </td>
                                {weekDays.map((day, i) => {
                                    const key = getKey(day, shiftType)
                                    const block = grid[key]
                                    return (
                                        <td
                                            key={i}
                                            className={cn(
                                                "border border-border p-2 align-top",
                                                block?.checked ? "bg-primary/5" : "bg-card"
                                            )}
                                        >
                                            <label className="flex items-start gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={block?.checked ?? false}
                                                    onChange={() => toggleBlock(key)}
                                                    className="mt-0.5 accent-primary"
                                                />
                                                <span className="text-xs text-muted-foreground">Create</span>
                                            </label>

                                            {block?.checked && (
                                                <select
                                                    value={block.assignedSellerId}
                                                    onChange={(e) => setSeller(key, e.target.value)}
                                                    className="mt-2 w-full text-xs border border-border bg-background px-2 py-1"
                                                >
                                                    <option value="">Unassigned</option>
                                                    {sellers.map((seller) => (
                                                        <option key={seller.id} value={seller.id}>
                                                            {seller.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                        </td>
                                    )
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center gap-4">
                <Button
                    onClick={handleSubmit}
                    disabled={checkedCount === 0 || mutation.isPending}
                >
                    {mutation.isPending
                        ? "Creating…"
                        : `Create ${checkedCount} shift block${checkedCount !== 1 ? "s" : ""}`}
                </Button>
                <Button
                    variant="outline"
                    onClick={() => router.push("/admin/shifts")}
                    disabled={mutation.isPending}
                >
                    Cancel
                </Button>
            </div>

        </div>
    )
}