// app/(protected)/admin/calculator/page.tsx

"use client"

import { useState, useMemo } from "react"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel, FieldDescription } from "@/components/ui/field"

function fmt(n: number) {
    return `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function pct(n: number) {
    return `${(n * 100).toFixed(1)}%`
}

export default function PricingCalculatorPage() {
    const [costPrice, setCostPrice] = useState(0)
    const [platformFeePercent, setPlatformFeePercent] = useState(5)
    const [shippingCost, setShippingCost] = useState(0)
    const [pfDiscount, setPfDiscount] = useState(50)
    const [targetMarginPercent, setTargetMarginPercent] = useState(30)
    const [customPrice, setCustomPrice] = useState(0)

    const results = useMemo(() => {
        const cost = costPrice
        const platformFee = platformFeePercent / 100
        const shipping = shippingCost
        const totalCost = cost + shipping

        // Break-even: price where revenue after platform fee = totalCost
        // price × (1 - platformFee) = totalCost → price = totalCost / (1 - platformFee)
        const breakEven = platformFee < 1 ? totalCost / (1 - platformFee) : 0

        // Target price: price where margin = targetMarginPercent
        // margin = (revenue - totalCost) / revenue
        // targetMargin = 1 - totalCost/revenue → revenue = totalCost / (1 - targetMargin)
        const targetMargin = targetMarginPercent / 100
        const targetRevenue = targetMargin < 1 ? totalCost / (1 - targetMargin) : 0
        // But revenue = price × (1 - platformFee), so price = revenue / (1 - platformFee)
        const targetPrice = platformFee < 1 ? targetRevenue / (1 - platformFee) : 0

        // PF version: subtract PF discount from price
        const targetPricePF = Math.max(0, targetPrice - pfDiscount)

        // Analysis at custom price
        const customRevenue = customPrice * (1 - platformFee)
        const customProfit = customRevenue - totalCost
        const customMargin = customRevenue > 0 ? customProfit / customRevenue : 0
        const customPFRevenue = (customPrice - pfDiscount) * (1 - platformFee)
        const customPFProfit = customPFRevenue - totalCost
        const customPFMargin = customPFRevenue > 0 ? customPFProfit / customPFRevenue : 0

        // Price points table: show 10 price points around the target
        const step = Math.max(50, Math.round(targetPrice / 10 / 50) * 50)
        const pricePoints = Array.from({ length: 9 }, (_, i) => {
            const price = Math.max(0, Math.round(targetPrice / step) * step + (i - 4) * step)
            const revenue = price * (1 - platformFee)
            const profit = revenue - totalCost
            const margin = revenue > 0 ? profit / revenue : 0
            return { price, revenue, profit, margin }
        }).filter((p) => p.price > 0)

        return {
            totalCost,
            breakEven,
            targetPrice,
            targetPricePF,
            customRevenue,
            customProfit,
            customMargin,
            customPFRevenue,
            customPFProfit,
            customPFMargin,
            pricePoints,
            platformFee,
        }
    }, [costPrice, platformFeePercent, shippingCost, pfDiscount, targetMarginPercent, customPrice])

    return (
        <div className="px-6 py-10 max-w-5xl mx-auto">

            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-foreground font-heading">Pricing Calculator</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Compute break-even price, target selling price, and net profit at different price points.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">

                {/* Inputs */}
                <div className="space-y-4">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">Inputs</p>

                    <Field>
                        <FieldLabel htmlFor="cost-price">Cost / acquisition price (₱)</FieldLabel>
                        <FieldDescription>What you paid for the item</FieldDescription>
                        <Input
                            id="cost-price"
                            type="number"
                            min={0}
                            value={costPrice || ""}
                            onChange={(e) => setCostPrice(parseFloat(e.target.value) || 0)}
                            placeholder="0"
                        />
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="platform-fee">Platform fee (%)</FieldLabel>
                        <FieldDescription>Shopee / TikTok commission percentage</FieldDescription>
                        <Input
                            id="platform-fee"
                            type="number"
                            min={0}
                            max={100}
                            step={0.1}
                            value={platformFeePercent || ""}
                            onChange={(e) => setPlatformFeePercent(parseFloat(e.target.value) || 0)}
                            placeholder="5"
                        />
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="shipping">Shipping cost (₱)</FieldLabel>
                        <FieldDescription>Shipping you absorb per item (0 if buyer pays)</FieldDescription>
                        <Input
                            id="shipping"
                            type="number"
                            min={0}
                            value={shippingCost || ""}
                            onChange={(e) => setShippingCost(parseFloat(e.target.value) || 0)}
                            placeholder="0"
                        />
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="pf-discount">Payment First discount (₱)</FieldLabel>
                        <FieldDescription>Discount offered for PF — affects PF price point</FieldDescription>
                        <Input
                            id="pf-discount"
                            type="number"
                            min={0}
                            value={pfDiscount || ""}
                            onChange={(e) => setPfDiscount(parseFloat(e.target.value) || 0)}
                            placeholder="50"
                        />
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="target-margin">Target margin (%)</FieldLabel>
                        <FieldDescription>Your desired profit margin after all costs</FieldDescription>
                        <Input
                            id="target-margin"
                            type="number"
                            min={0}
                            max={100}
                            value={targetMarginPercent || ""}
                            onChange={(e) => setTargetMarginPercent(parseFloat(e.target.value) || 0)}
                            placeholder="30"
                        />
                    </Field>
                </div>

                {/* Key results */}
                <div className="space-y-4">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading">Results</p>

                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { label: "Total cost", value: fmt(results.totalCost), desc: "Cost + shipping" },
                            { label: "Break-even price", value: fmt(results.breakEven), desc: "No profit, no loss" },
                            { label: "Target price (COD)", value: fmt(results.targetPrice), desc: `At ${targetMarginPercent}% margin` },
                            { label: "Target price (PF)", value: fmt(results.targetPricePF), desc: `After ₱${pfDiscount} PF discount` },
                        ].map((item) => (
                            <div key={item.label} className="border border-border p-3">
                                <p className="text-xs text-muted-foreground">{item.label}</p>
                                <p className="text-lg font-bold text-foreground font-heading mt-0.5">{item.value}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* Custom price analysis */}
                    <div className="border border-border p-4 space-y-3">
                        <div>
                            <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading mb-2">
                                Analyze a custom price
                            </p>
                            <Input
                                type="number"
                                min={0}
                                value={customPrice || ""}
                                onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                                placeholder="Enter a selling price…"
                            />
                        </div>
                        {customPrice > 0 && (
                            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
                                <div>
                                    <p className="text-xs text-muted-foreground">COD profit</p>
                                    <p className={`font-bold text-sm ${results.customProfit >= 0 ? "text-green-600" : "text-destructive"}`}>
                                        {fmt(results.customProfit)} ({pct(results.customMargin)})
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">PF profit (-₱{pfDiscount})</p>
                                    <p className={`font-bold text-sm ${results.customPFProfit >= 0 ? "text-green-600" : "text-destructive"}`}>
                                        {fmt(results.customPFProfit)} ({pct(results.customPFMargin)})
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Price points table */}
            {results.totalCost > 0 && (
                <div className="mt-10">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-heading mb-3">
                        Price point comparison
                    </p>
                    <div className="border border-border overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/50">
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Selling price</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Revenue after fee</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Profit</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Margin</th>
                                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground" />
                                </tr>
                            </thead>
                            <tbody>
                                {results.pricePoints.map((p) => {
                                    const isTarget = Math.abs(p.price - results.targetPrice) < 25
                                    return (
                                        <tr
                                            key={p.price}
                                            className={`border-b border-border last:border-0 ${isTarget ? "bg-primary/5 font-medium" : "hover:bg-muted/20"
                                                }`}
                                        >
                                            <td className="px-4 py-2.5 font-medium text-foreground">
                                                {fmt(p.price)}
                                                {isTarget && (
                                                    <span className="ml-2 text-xs text-primary border border-primary/30 px-1.5 py-0.5">
                                                        Target
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-2.5 text-muted-foreground">{fmt(p.revenue)}</td>
                                            <td className={`px-4 py-2.5 font-semibold ${p.profit >= 0 ? "text-green-600" : "text-destructive"}`}>
                                                {fmt(p.profit)}
                                            </td>
                                            <td className={`px-4 py-2.5 ${p.margin >= 0 ? "text-foreground" : "text-destructive"}`}>
                                                {pct(p.margin)}
                                            </td>
                                            <td className="px-4 py-2.5">
                                                {p.price < results.breakEven && (
                                                    <span className="text-xs text-destructive">Below break-even</span>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

        </div>
    )
}