// features/buyers/services/auto-tag.service.ts

import prisma from "@/lib/prisma"
import { getSettings } from "@/features/settings/services/setting.service"

/**
 * Checks if a buyer has crossed the purchase threshold and
 * auto-assigns the "Frequent Buyer" tag if so.
 * Called after every sale creation/item add.
 */
export async function checkAndAutoTagBuyer(buyerId: string): Promise<void> {
    const settings = await getSettings()
    if (!settings.auto_tag_enabled) return

    const threshold = settings.auto_tag_purchase_threshold

    // Count completed sales for this buyer
    const purchaseCount = await prisma.sale.count({
        where: {
            buyerId,
            isVoided: false,
        },
    })

    if (purchaseCount < threshold) return

    // Find the "Frequent Buyer" tag
    const frequentBuyerTag = await prisma.buyerTag.findFirst({
        where: { name: "Frequent Buyer" },
    })

    if (!frequentBuyerTag) return

    // Assign if not already assigned
    await prisma.buyerTagAssignment.upsert({
        where: { buyerId_tagId: { buyerId, tagId: frequentBuyerTag.id } },
        update: {},
        create: { buyerId, tagId: frequentBuyerTag.id },
    })
}