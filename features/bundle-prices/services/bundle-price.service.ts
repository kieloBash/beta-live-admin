// features/bundle-prices/services/bundle-price.service.ts

import prisma from "@/lib/prisma"
import type {
    CreateBundlePriceInput,
    UpdateBundlePriceInput,
} from "@/features/bundle-prices"

// Derives a human-readable label from component prices e.g. "259 & 299"
function buildLabel(componentPrices: number[] | string[]): string {
    return componentPrices
        .map((p) => Number(p).toLocaleString("en-PH"))
        .join(" & ")
}

const BUNDLE_SELECT = {
    id: true,
    componentPrices: true,
    bundleTotal: true,
    pfDiscount: true,
    createdAt: true,
    updatedAt: true,
} as const

function withLabel<T extends { componentPrices: unknown[] }>(bundle: T) {
    return {
        ...bundle,
        label: buildLabel(bundle.componentPrices as string[]),
    }
}

export async function getBundlePrices() {
    const bundles = await prisma.bundlePrice.findMany({
        select: BUNDLE_SELECT,
        orderBy: { createdAt: "desc" },
    })
    return bundles.map(withLabel)
}

export async function createBundlePrice(input: CreateBundlePriceInput) {
    const bundle = await prisma.bundlePrice.create({
        data: {
            componentPrices: input.componentPrices,
            bundleTotal: input.bundleTotal,
            pfDiscount: input.pfDiscount,
        },
        select: BUNDLE_SELECT,
    })
    return withLabel(bundle)
}

export async function updateBundlePrice(
    id: string,
    input: UpdateBundlePriceInput
) {
    const existing = await prisma.bundlePrice.findUnique({ where: { id } })
    if (!existing) throw new Error("Bundle price not found")

    const bundle = await prisma.bundlePrice.update({
        where: { id },
        data: {
            componentPrices: input.componentPrices,
            bundleTotal: input.bundleTotal,
            pfDiscount: input.pfDiscount,
        },
        select: BUNDLE_SELECT,
    })
    return withLabel(bundle)
}

export async function deleteBundlePrice(id: string) {
    const existing = await prisma.bundlePrice.findUnique({ where: { id } })
    if (!existing) throw new Error("Bundle price not found")

    await prisma.bundlePrice.delete({ where: { id } })
}