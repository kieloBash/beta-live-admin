// features/shifts/hooks/use-shifts.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
    getShifts,
    getShift,
    bulkCreateShifts,
    updateShift,
    claimShift,
    completeClaim,
    acknowledgeAlert,
    getAlertCount,
    removeClaim,
} from "@/features/shifts"
import type {
    BulkCreateShiftsInput,
    UpdateShiftInput,
    ClaimShiftInput,
} from "@/features/shifts"
import { toast } from "sonner";

const QUERY_KEY = "shifts"

export function useShifts(params?: { weekStart?: string; sellerId?: string }) {
    return useQuery({
        queryKey: [QUERY_KEY, params],
        queryFn: () => getShifts(params),
    })
}

export function useShift(id: string) {
    return useQuery({
        queryKey: [QUERY_KEY, id],
        queryFn: () => getShift(id),
        enabled: !!id,
    })
}

export function useShiftAlertCount() {
    return useQuery({
        queryKey: [QUERY_KEY, "alerts"],
        queryFn: getAlertCount,
        refetchInterval: 60_000, // refetch every minute
    })
}

export function useBulkCreateShifts() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: BulkCreateShiftsInput) => bulkCreateShifts(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useUpdateShift(id: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: UpdateShiftInput) => updateShift(id, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useClaimShift(shiftId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: ClaimShiftInput) => claimShift(shiftId, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useCompleteClaim(shiftId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (claimId: string) => completeClaim(shiftId, claimId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useAcknowledgeAlert(shiftId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (claimId: string) => acknowledgeAlert(shiftId, claimId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, "alerts"] })
        },
    })
}

export function useRemoveClaim(shiftId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (claimId: string) => removeClaim(shiftId, claimId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY, "alerts"] })
        },
        onError(error, variables, onMutateResult, context) {
            const message = (error as any).response.data.error
            toast.error(message)
        },
    })
}