// features/reports/hooks/use-reports.ts

import { useQuery } from "@tanstack/react-query"
import api from "@/lib/axios"

export type PlatformReport = {
    platform: string
    totalItems: number
    totalRevenue: number
    byStatus: Record<string, number>
}

export type LeaderboardEntry = {
    id: string
    name: string
    username: string
    totalRevenue: number
    totalItems: number
    platforms: Record<string, number>
}

export function usePlatformReport(params?: {
    dateFrom?: string
    dateTo?: string
    sellerId?: string
}) {
    return useQuery({
        queryKey: ["reports", "platform", params],
        queryFn: async () => {
            const { data } = await api.get<{ data: PlatformReport[] }>("/reports/platform", { params })
            return data.data
        },
    })
}

export function useLeaderboard(params?: {
    dateFrom?: string
    dateTo?: string
}) {
    return useQuery({
        queryKey: ["reports", "leaderboard", params],
        queryFn: async () => {
            const { data } = await api.get<{ data: LeaderboardEntry[] }>("/reports/leaderboard", { params })
            return data.data
        },
    })
}

export function useAgingCount() {
    return useQuery({
        queryKey: ["items", "aging", "count"],
        queryFn: async () => {
            const { data } = await api.get<{ data: { count: number } }>("/items/aging?countOnly=true")
            return data.data.count
        },
        refetchInterval: 5 * 60 * 1000,
    })
}

export function useAgingItems() {
    return useQuery({
        queryKey: ["items", "aging"],
        queryFn: async () => {
            const { data } = await api.get<{ data: unknown[] }>("/items/aging")
            return data.data
        },
    })
}