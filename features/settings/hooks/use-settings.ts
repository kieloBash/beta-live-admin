// features/settings/hooks/use-settings.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getSettings, updateSettings } from "@/features/settings"
import type { UpdateSettingsInput } from "@/features/settings"

const QUERY_KEY = "settings"

export function useSettings() {
    return useQuery({
        queryKey: [QUERY_KEY],
        queryFn: getSettings,
        staleTime: 5 * 60 * 1000, // 5 minutes — settings rarely change
    })
}

export function useUpdateSettings() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: UpdateSettingsInput) => updateSettings(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}