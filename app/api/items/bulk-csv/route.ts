// app/api/items/bulk-csv/route.ts

import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/guard"
import prisma from "@/lib/prisma"
import { Role } from "@/app/generated/prisma/client"

export type CSVPreviewRow = {
    rowIndex: number
    buyerName: string
    buyerId: string | null
    categoryName: string
    categoryId: string | null
    price: number
    platform: string
    paymentType: string
    discountAmount: number
    notes: string
    error: string | null
}

export async function POST(request: NextRequest) {
    try {
        await requireRole(request, [Role.ADMIN, Role.SELLER])

        const body = await request.json()
        const { csv } = body as { csv: string }

        if (!csv?.trim()) {
            return NextResponse.json({ error: "CSV content is required" }, { status: 400 })
        }

        const lines = csv.trim().split("\n").map((l) => l.trim()).filter(Boolean)
        if (lines.length < 2) {
            return NextResponse.json({ error: "CSV must have a header row and at least one data row" }, { status: 400 })
        }

        // Parse header — normalize to lowercase
        const headers = lines[0].split(",").map((h) => h.replace(/"/g, "").trim().toLowerCase())

        const requiredColumns = ["buyer_name", "category", "price"]
        for (const col of requiredColumns) {
            if (!headers.includes(col)) {
                return NextResponse.json(
                    { error: `Missing required column: ${col}` },
                    { status: 400 }
                )
            }
        }

        // Fetch all categories and buyers for lookup
        const [categories, buyers] = await Promise.all([
            prisma.category.findMany({ select: { id: true, name: true } }),
            prisma.buyer.findMany({ select: { id: true, name: true } }),
        ])

        const categoryMap = new Map(categories.map((c) => [c.name.toLowerCase(), c]))
        const buyerMap = new Map(buyers.map((b) => [b.name.toLowerCase(), b]))

        const preview: CSVPreviewRow[] = []

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i]
            // Handle quoted CSV values
            const values = line.match(/(".*?"|[^,]+)(?=,|$)/g)?.map(
                (v) => v.replace(/^"|"$/g, "").trim()
            ) ?? []

            const get = (col: string) => values[headers.indexOf(col)] ?? ""

            const buyerName = get("buyer_name")
            const categoryName = get("category")
            const priceStr = get("price")
            const platform = get("platform")?.toUpperCase() || "SHOPEE"
            const paymentType = get("payment_type")?.toUpperCase() || "COD"
            const discountAmount = parseFloat(get("discount") || "0") || 0
            const notes = get("notes") || ""

            const errors: string[] = []

            // Validate buyer
            const buyer = buyerMap.get(buyerName.toLowerCase())
            if (!buyerName) errors.push("buyer_name is required")

            // Validate category
            const category = categoryMap.get(categoryName.toLowerCase())
            if (!categoryName) errors.push("category is required")
            else if (!category) errors.push(`Category "${categoryName}" not found`)

            // Validate price
            const price = parseFloat(priceStr)
            if (!priceStr || isNaN(price) || price <= 0) errors.push("price must be a positive number")

            // Validate platform
            const validPlatforms = ["SHOPEE", "TIKTOK", "FACEBOOK", "OTHER"]
            if (!validPlatforms.includes(platform)) errors.push(`platform must be one of: ${validPlatforms.join(", ")}`)

            // Validate payment type
            const validPayments = ["COD", "PREPAID"]
            if (!validPayments.includes(paymentType)) errors.push(`payment_type must be COD or PREPAID`)

            preview.push({
                rowIndex: i,
                buyerName,
                buyerId: buyer?.id ?? null,
                categoryName,
                categoryId: category?.id ?? null,
                price: isNaN(price) ? 0 : price,
                platform,
                paymentType,
                discountAmount,
                notes,
                error: errors.length > 0 ? errors.join("; ") : null,
            })
        }

        const validRows = preview.filter((r) => r.error === null).length
        const invalidRows = preview.filter((r) => r.error !== null).length

        return NextResponse.json({
            data: {
                preview,
                validRows,
                invalidRows,
                totalRows: preview.length,
            },
        }, { status: 200 })
    } catch (error) {
        if (error instanceof NextResponse) return error
        const message = error instanceof Error ? error.message : "Something went wrong"
        return NextResponse.json({ error: message }, { status: 500 })
    }
}