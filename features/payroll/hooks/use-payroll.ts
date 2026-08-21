// features/payroll/hooks/use-payroll.ts

import { useQuery } from "@tanstack/react-query"
import api from "@/lib/axios"
import type { PayrollSummary } from "@/features/payroll/types/payroll.types"

type PayrollParams = {
    dateFrom: string
    dateTo: string
    sellerId?: string
}

export function usePayroll(params: PayrollParams) {
    return useQuery({
        queryKey: ["payroll", params],
        queryFn: async () => {
            const { data } = await api.get<{ data: PayrollSummary }>("/payroll", { params })
            return data.data
        },
        enabled: !!params.dateFrom && !!params.dateTo,
    })
}

export async function exportPayrollCSV(params: PayrollParams): Promise<void> {
    const response = await api.get("/payroll/export", {
        params,
        responseType: "blob",
    })
    const url = URL.createObjectURL(new Blob([response.data], { type: "text/csv" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `payroll-${params.dateFrom}-to-${params.dateTo}.csv`
    a.click()
    URL.revokeObjectURL(url)
}