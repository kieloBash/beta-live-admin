// features/sales/hooks/use-sales.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
    getSales,
    getSalesSummary,
    getTopSellers,
    exportSalesCSV,
    getSale,
    updateSale,
    voidSale,
    getBuyerSales,
} from "@/features/sales"
import type { SaleParams, UpdateSaleInput } from "@/features/sales"

const QUERY_KEY = "sales"

export function useSales(params?: SaleParams) {
    return useQuery({
        queryKey: [QUERY_KEY, params],
        queryFn: () => getSales(params),
    })
}

export function useSalesSummary(params?: Omit<SaleParams, "shiftClaimId" | "buyerId">) {
    return useQuery({
        queryKey: [QUERY_KEY, "summary", params],
        queryFn: () => getSalesSummary(params),
    })
}

export function useTopSellers(params?: Omit<SaleParams, "shiftClaimId" | "buyerId" | "sellerId">) {
    return useQuery({
        queryKey: [QUERY_KEY, "top-sellers", params],
        queryFn: () => getTopSellers(params),
    })
}

export function useExportSalesCSV() {
    return useMutation({
        mutationFn: (params?: Omit<SaleParams, "shiftClaimId" | "buyerId">) =>
            exportSalesCSV(params),
    })
}

export function useSale(id: string) {
    return useQuery({
        queryKey: [QUERY_KEY, id],
        queryFn: () => getSale(id),
        enabled: !!id,
    })
}

export function useBuyerSales(buyerId: string) {
    return useQuery({
        queryKey: [QUERY_KEY, "buyer", buyerId],
        queryFn: () => getBuyerSales(buyerId),
        enabled: !!buyerId,
    })
}

export function useUpdateSale(id: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: UpdateSaleInput) => updateSale(id, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
        },
    })
}

export function useVoidSale() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => voidSale(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
            queryClient.invalidateQueries({ queryKey: ["items"] })
        },
    })
}