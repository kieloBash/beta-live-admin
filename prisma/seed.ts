// prisma/seed.ts

import { ItemStatus, PaymentType, Platform, PrismaClient, Role, ShiftClaimStatus, ShiftStatus, ShiftType } from "@/app/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import bcrypt from "bcryptjs"
import { getWeekDays, manilaBusinessDate } from "../lib/utils/timezone"

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
})

const prisma = new PrismaClient({ adapter })

async function main() {
    console.log("🌱 Seeding database...")

    // ─── Users ────────────────────────────────────────────────────────────────
    const adminHash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD ?? "admin123", 12)
    const admin = await prisma.user.upsert({
        where: { email: process.env.SEED_ADMIN_EMAIL ?? "admin@liveadmin.com" },
        update: {},
        create: {
            name: process.env.SEED_ADMIN_NAME ?? "Admin",
            username: process.env.SEED_ADMIN_USERNAME ?? "admin",
            email: process.env.SEED_ADMIN_EMAIL ?? "admin@liveadmin.com",
            passwordHash: adminHash,
            role: Role.ADMIN,
            isActive: true,
        },
    })
    console.log(`✅ Admin: ${admin.email}`)

    const assistantHash = await bcrypt.hash("assistant123", 12)
    const assistant = await prisma.user.upsert({
        where: { email: "assistant@liveadmin.com" },
        update: {},
        create: {
            name: "Assistant Owner",
            username: "assistant",
            email: "assistant@liveadmin.com",
            passwordHash: assistantHash,
            role: Role.ASSISTANT_OWNER,
            isActive: true,
        },
    })
    console.log(`✅ Assistant Owner: ${assistant.email}`)

    const sellerHash = await bcrypt.hash("seller123", 12)

    const seller1 = await prisma.user.upsert({
        where: { email: "seller1@liveadmin.com" },
        update: {},
        create: {
            name: "Ana Reyes",
            username: "ana_reyes",
            email: "seller1@liveadmin.com",
            passwordHash: sellerHash,
            role: Role.SELLER,
            isActive: true,
            commissionRate: 0.05, // 5%
        },
    })
    console.log(`✅ Seller 1: ${seller1.email}`)

    const seller2 = await prisma.user.upsert({
        where: { email: "seller2@liveadmin.com" },
        update: {},
        create: {
            name: "Carlo Santos",
            username: "carlo_santos",
            email: "seller2@liveadmin.com",
            passwordHash: sellerHash,
            role: Role.SELLER,
            isActive: true,
            commissionRate: 0.05,
        },
    })
    console.log(`✅ Seller 2: ${seller2.email}`)

    const seller3 = await prisma.user.upsert({
        where: { email: "seller3@liveadmin.com" },
        update: {},
        create: {
            name: "Maria Cruz",
            username: "maria_cruz",
            email: "seller3@liveadmin.com",
            passwordHash: sellerHash,
            role: Role.SELLER,
            isActive: true,
            commissionRate: 0.04, // 4%
        },
    })
    console.log(`✅ Seller 3: ${seller3.email}`)

    // ─── Categories + Quick Prices ────────────────────────────────────────────
    const categoryData = [
        { name: "Tops", prices: [99, 149, 199, 249] },
        { name: "Bottoms", prices: [149, 199, 249, 299] },
        { name: "Dresses", prices: [199, 249, 299, 349] },
        { name: "Outerwear", prices: [299, 349, 399, 499] },
        { name: "Bags", prices: [199, 299, 399] },
        { name: "Shoes", prices: [249, 299, 349, 399] },
        { name: "Accessories", prices: [49, 99, 149] },
    ]

    const categories: Record<string, string> = {}
    for (const cat of categoryData) {
        const category = await prisma.category.upsert({
            where: { name: cat.name },
            update: {},
            create: { name: cat.name },
        })
        categories[cat.name] = category.id
        await prisma.quickPrice.deleteMany({ where: { categoryId: category.id } })
        await prisma.quickPrice.createMany({
            data: cat.prices.map((price) => ({ categoryId: category.id, price })),
        })
        console.log(`✅ Category: ${category.name}`)
    }

    // ─── Bundle Prices ────────────────────────────────────────────────────────
    await prisma.bundlePrice.deleteMany()
    const bundleData = [
        { componentPrices: [199, 199], bundleTotal: 350, pfDiscount: 30 },
        { componentPrices: [249, 249], bundleTotal: 450, pfDiscount: 40 },
        { componentPrices: [299, 299], bundleTotal: 550, pfDiscount: 50 },
        { componentPrices: [199, 249], bundleTotal: 400, pfDiscount: 35 },
        { componentPrices: [249, 299], bundleTotal: 499, pfDiscount: 50 },
        { componentPrices: [199, 199, 199], bundleTotal: 499, pfDiscount: 50 },
    ]
    const bundles: { id: string; componentPrices: number[]; bundleTotal: number; pfDiscount: number }[] = []
    for (const bundle of bundleData) {
        const b = await prisma.bundlePrice.create({ data: bundle })
        bundles.push({ id: b.id, ...bundle })
        console.log(`✅ Bundle: ${bundle.componentPrices.join(" & ")} → ₱${bundle.bundleTotal}`)
    }

    // ─── Buyer Tags ───────────────────────────────────────────────────────────
    const tagNames = ["Frequent Buyer", "VIP", "COD Only", "Problematic", "New Buyer"]
    const tags: Record<string, string> = {}
    for (const tagName of tagNames) {
        const tag = await prisma.buyerTag.upsert({
            where: { name: tagName },
            update: {},
            create: { name: tagName },
        })
        tags[tagName] = tag.id
        console.log(`✅ Tag: ${tag.name}`)
    }

    // ─── Buyers ───────────────────────────────────────────────────────────────
    const buyerData = [
        { name: "Maria Santos", tagNames: ["Frequent Buyer", "VIP"] },
        { name: "Juan dela Cruz", tagNames: ["Frequent Buyer"] },
        { name: "Ana Reyes", tagNames: [] },
        { name: "Pedro Garcia", tagNames: ["COD Only"] },
        { name: "Rosa Mendoza", tagNames: ["New Buyer"] },
        { name: "Carlo Villanueva", tagNames: ["Frequent Buyer", "COD Only"] },
        { name: "Liza Bautista", tagNames: [] },
        { name: "Mark Aquino", tagNames: ["VIP"] },
        { name: "Jenny Ramos", tagNames: ["New Buyer"] },
        { name: "Ben Torres", tagNames: ["Problematic"] },
    ]

    const buyers: Record<string, string> = {}
    for (const buyerInfo of buyerData) {
        let buyer = await prisma.buyer.findFirst({ where: { name: buyerInfo.name } })
        if (!buyer) {
            buyer = await prisma.buyer.create({ data: { name: buyerInfo.name } })
        }
        buyers[buyerInfo.name] = buyer.id
        await prisma.buyerTagAssignment.deleteMany({ where: { buyerId: buyer.id } })
        for (const tagName of buyerInfo.tagNames) {
            const tagId = tags[tagName]
            if (tagId) {
                await prisma.buyerTagAssignment.create({ data: { buyerId: buyer.id, tagId } })
            }
        }
        console.log(`✅ Buyer: ${buyer.name}`)
    }

    // ─── Default Settings ────────────────────────────────────────────────────
    console.log("\n⚙️  Seeding settings...")

    const defaultSettings = [
        // Aging alerts
        { key: "aging_alert_days", value: "3" },

        // Auto-tagging
        { key: "auto_tag_enabled", value: "true" },
        { key: "auto_tag_purchase_threshold", value: "5" },

        // Freebie formula
        { key: "freebie_threshold", value: "800" },

        // Default PF discount
        { key: "pf_discount_default", value: "50" },

        // Shift windows (24-hour Manila time)
        { key: "shift_morning_start", value: "5" },
        { key: "shift_morning_end", value: "10" },
        { key: "shift_afternoon_start", value: "11" },
        { key: "shift_afternoon_end", value: "17" },
        { key: "shift_evening_start", value: "18" },
        { key: "shift_evening_end", value: "24" },

        // Buyer duplicate warning similarity threshold (0–1)
        { key: "buyer_similarity_threshold", value: "0.3" },

        // Daily sales email
        { key: "daily_email_enabled", value: "false" },
        { key: "daily_email_recipients", value: "" },
        { key: "daily_email_time", value: "23:59" },

        // Copy message template
        {
            key: "copy_message_template",
            value: `Hi [buyer]! 🛍️\n\nHere's your order summary:\n[items_detailed]\n\nTotal: [total]\nFreebies: [freebies]\nPayment: [payment]\nPlatform: [platform]\n\nThank you for your purchase! 💕`,
        },
    ]

    for (const setting of defaultSettings) {
        await prisma.setting.upsert({
            where: { key: setting.key },
            update: {},
            create: setting,
        })
        console.log(`✅ Setting: ${setting.key}`)
    }
    console.log("\n📅 Seeding shifts...")

    const today = new Date()
    const currentWeekDays = getWeekDays(today)
    const prevWeekDays = getWeekDays(new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000))

    async function upsertShift(date: Date, shiftType: ShiftType, assignedSellerId?: string) {
        const businessDate = manilaBusinessDate(date)
        return prisma.shift.upsert({
            where: { date_shiftType: { date: businessDate, shiftType } },
            update: { assignedSellerId: assignedSellerId ?? null },
            create: {
                date: businessDate,
                shiftType,
                status: ShiftStatus.OPEN,
                assignedSellerId: assignedSellerId ?? null,
            },
        })
    }

    async function upsertClaim(
        shiftId: string,
        sellerId: string,
        assignedSellerId: string | null,
        status: ShiftClaimStatus = ShiftClaimStatus.ACTIVE,
        alertAcknowledged = false
    ) {
        const isBackup = !assignedSellerId || assignedSellerId !== sellerId
        return prisma.shiftClaim.upsert({
            where: { shiftId_sellerId: { shiftId, sellerId } },
            update: { status, isBackup, alertAcknowledged },
            create: { shiftId, sellerId, isBackup, alertAcknowledged, status },
        })
    }

    // Previous week — completed shifts
    const prevMon = prevWeekDays[0]
    const prevMonMorning = await upsertShift(prevMon, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: prevMonMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    const prevMonMorningClaim = await upsertClaim(prevMonMorning.id, seller1.id, seller1.id, ShiftClaimStatus.COMPLETED)

    const prevMonAfternoon = await upsertShift(prevMon, ShiftType.AFTERNOON, seller2.id)
    await prisma.shift.update({ where: { id: prevMonAfternoon.id }, data: { status: ShiftStatus.COMPLETED } })
    const prevMonAfternoonClaim = await upsertClaim(prevMonAfternoon.id, seller1.id, seller2.id, ShiftClaimStatus.COMPLETED, false)

    const prevWed = prevWeekDays[2]
    const prevWedEvening = await upsertShift(prevWed, ShiftType.EVENING)
    await prisma.shift.update({ where: { id: prevWedEvening.id }, data: { status: ShiftStatus.COMPLETED } })
    const prevWedEveningClaim = await upsertClaim(prevWedEvening.id, seller3.id, null, ShiftClaimStatus.COMPLETED, true)

    const prevFri = prevWeekDays[4]
    const prevFriMorning = await upsertShift(prevFri, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: prevFriMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    const prevFriMorningClaim1 = await upsertClaim(prevFriMorning.id, seller1.id, seller1.id, ShiftClaimStatus.COMPLETED)
    const prevFriMorningClaim2 = await upsertClaim(prevFriMorning.id, seller2.id, seller1.id, ShiftClaimStatus.COMPLETED, true)

    console.log(`✅ Previous week shifts created`)

    // Current week
    const curMon = currentWeekDays[0]
    await upsertShift(curMon, ShiftType.MORNING, seller1.id)

    const curMonAfternoon = await upsertShift(curMon, ShiftType.AFTERNOON, seller2.id)
    await prisma.shift.update({ where: { id: curMonAfternoon.id }, data: { status: ShiftStatus.ACTIVE } })
    const curMonAfternoonClaim = await upsertClaim(curMonAfternoon.id, seller2.id, seller2.id)

    await upsertShift(curMon, ShiftType.EVENING)

    const curTue = currentWeekDays[1]
    const curTueMorning = await upsertShift(curTue, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: curTueMorning.id }, data: { status: ShiftStatus.ACTIVE } })
    const curTueMorningClaim = await upsertClaim(curTueMorning.id, seller2.id, seller1.id, ShiftClaimStatus.ACTIVE, false)

    const curTueAfternoon = await upsertShift(curTue, ShiftType.AFTERNOON, seller3.id)
    await prisma.shift.update({ where: { id: curTueAfternoon.id }, data: { status: ShiftStatus.ACTIVE } })
    const curTueAfternoonClaim = await upsertClaim(curTueAfternoon.id, seller3.id, seller3.id)

    const curWed = currentWeekDays[2]
    const curWedMorning = await upsertShift(curWed, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: curWedMorning.id }, data: { status: ShiftStatus.ACTIVE } })
    const curWedMorningClaim1 = await upsertClaim(curWedMorning.id, seller1.id, seller1.id)
    const curWedMorningClaim2 = await upsertClaim(curWedMorning.id, seller2.id, seller1.id, ShiftClaimStatus.ACTIVE, false)

    const curWedEvening = await upsertShift(curWed, ShiftType.EVENING)
    await prisma.shift.update({ where: { id: curWedEvening.id }, data: { status: ShiftStatus.ACTIVE } })
    const curWedEveningClaim = await upsertClaim(curWedEvening.id, seller3.id, null, ShiftClaimStatus.ACTIVE, false)

    const curThu = currentWeekDays[3]
    await upsertShift(curThu, ShiftType.MORNING, seller2.id)

    const curFri = currentWeekDays[4]
    await upsertShift(curFri, ShiftType.MORNING, seller1.id)
    await upsertShift(curFri, ShiftType.AFTERNOON, seller2.id)
    await upsertShift(curFri, ShiftType.EVENING, seller3.id)

    const curSat = currentWeekDays[5]
    await upsertShift(curSat, ShiftType.MORNING)

    console.log(`✅ Current week shifts created`)

    // ─── Items & Sales ────────────────────────────────────────────────────────
    console.log("\n🛍️  Seeding items & sales...")

    // Helper: get or create a sale for a buyer+shiftClaim
    async function getOrCreateSale(shiftClaimId: string, buyerId: string) {
        const existing = await prisma.sale.findFirst({
            where: { shiftClaimId, buyerId, isVoided: false },
        })
        if (existing) return existing
        return prisma.sale.create({ data: { shiftClaimId, buyerId } })
    }

    // Helper: recalculate sale totals
    async function recalcSale(saleId: string) {
        const sale = await prisma.sale.findUnique({
            where: { id: saleId },
            include: {
                saleItems: { include: { appliedBundleItem: true } },
                appliedBundles: true,
            },
        })
        if (!sale) return

        const bundleTotal = sale.appliedBundles.reduce((sum, b) => sum + Number(b.bundleTotal), 0)
        const bundledIds = new Set(
            sale.saleItems.filter((si) => si.appliedBundleItem).map((si) => si.id)
        )
        const unbundledTotal = sale.saleItems
            .filter((si) => !bundledIds.has(si.id))
            .reduce((sum, si) => sum + Number(si.priceAtSale) - Number(si.discountAmount), 0)
        const totalAmount = bundleTotal + unbundledTotal
        const freebieCount = Math.floor(totalAmount / 800) + sale.manualFreebieBonus

        await prisma.sale.update({ where: { id: saleId }, data: { totalAmount, freebieCount } })
    }

    // Helper: add a single item to a sale
    async function addItem(
        shiftClaimId: string,
        buyerId: string,
        categoryName: string,
        price: number,
        platform: Platform,
        paymentType: PaymentType,
        discountAmount: number,
        status: ItemStatus
    ) {
        const categoryId = categories[categoryName]
        const sale = await getOrCreateSale(shiftClaimId, buyerId)
        const item = await prisma.item.create({
            data: {
                name: categoryName,
                categoryId,
                platform,
                status,
                shiftClaimId,
            },
        })
        await prisma.saleItem.create({
            data: {
                saleId: sale.id,
                itemId: item.id,
                priceAtSale: price,
                paymentType,
                discountAmount: paymentType === PaymentType.PREPAID ? discountAmount : 0,
            },
        })
        await recalcSale(sale.id)
        return { item, sale }
    }

    // Helper: add a bundle
    async function addBundle(
        shiftClaimId: string,
        buyerId: string,
        bundleIndex: number,
        categoryNames: string[],
        platform: Platform,
        paymentType: PaymentType,
        pfDiscount: number,
        itemStatus: ItemStatus
    ) {
        const bundle = bundles[bundleIndex]
        const sale = await getOrCreateSale(shiftClaimId, buyerId)

        const saleItemIds: string[] = []
        for (let i = 0; i < categoryNames.length; i++) {
            const categoryId = categories[categoryNames[i]]
            const item = await prisma.item.create({
                data: {
                    name: categoryNames[i],
                    categoryId,
                    platform,
                    status: itemStatus,
                    shiftClaimId,
                },
            })
            const si = await prisma.saleItem.create({
                data: {
                    saleId: sale.id,
                    itemId: item.id,
                    priceAtSale: bundle.componentPrices[i],
                    paymentType,
                    discountAmount: 0,
                },
            })
            saleItemIds.push(si.id)
        }

        const appliedBundle = await prisma.appliedBundle.create({
            data: {
                saleId: sale.id,
                bundlePriceId: bundle.id,
                bundleTotal:
                    paymentType === PaymentType.PREPAID
                        ? bundle.bundleTotal - pfDiscount
                        : bundle.bundleTotal,
                pfDiscount: paymentType === PaymentType.PREPAID ? pfDiscount : 0,
            },
        })

        for (const saleItemId of saleItemIds) {
            await prisma.appliedBundleItem.create({
                data: { appliedBundleId: appliedBundle.id, saleItemId },
            })
        }

        await recalcSale(sale.id)
        return sale
    }

    // ── PREVIOUS WEEK SALES (completed/reconciled) ────────────────────────────

    // Prev Mon Morning — Ana's shift: Maria Santos bought 3 items (all SOLD_CONFIRMED)
    await addItem(prevMonMorningClaim.id, buyers["Maria Santos"], "Tops", 199, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(prevMonMorningClaim.id, buyers["Maria Santos"], "Bottoms", 249, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(prevMonMorningClaim.id, buyers["Juan dela Cruz"], "Dresses", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ Prev Mon Morning — 3 items (SOLD_CONFIRMED)`)

    // Prev Mon Afternoon — backup Ana's shift: bundle + single item
    await addBundle(prevMonAfternoonClaim.id, buyers["Rosa Mendoza"], 0, ["Tops", "Bottoms"], Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(prevMonAfternoonClaim.id, buyers["Pedro Garcia"], "Accessories", 99, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.JOYJOY)
    console.log(`✅ Prev Mon Afternoon — bundle + 1 item (mixed status)`)

    // Prev Wed Evening — Maria Cruz's backup shift
    await addItem(prevWedEveningClaim.id, buyers["Liza Bautista"], "Shoes", 349, Platform.TIKTOK, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(prevWedEveningClaim.id, buyers["Liza Bautista"], "Bags", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ Prev Wed Evening — 2 items (SOLD_CONFIRMED)`)

    // Prev Fri Morning — multi-seller: Ana + Carlo backup
    await addItem(prevFriMorningClaim1.id, buyers["Mark Aquino"], "Outerwear", 399, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(prevFriMorningClaim1.id, buyers["Mark Aquino"], "Tops", 149, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(prevFriMorningClaim2.id, buyers["Jenny Ramos"], "Dresses", 249, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.RETURNED_TO_SELLER)
    console.log(`✅ Prev Fri Morning — 3 items across 2 sellers`)

    // ── CURRENT WEEK SALES (active/pending) ───────────────────────────────────

    // Cur Mon Afternoon — Carlo's normal shift (COMPLETED items — pending reconciliation)
    await addItem(curMonAfternoonClaim.id, buyers["Maria Santos"], "Tops", 199, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.COMPLETED)
    await addItem(curMonAfternoonClaim.id, buyers["Maria Santos"], "Accessories", 149, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.COMPLETED)
    await addItem(curMonAfternoonClaim.id, buyers["Carlo Villanueva"], "Bottoms", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.COMPLETED)
    console.log(`✅ Cur Mon Afternoon — 3 items (COMPLETED, pending reconciliation)`)

    // Cur Tue Morning — Carlo backup on Ana's shift
    await addItem(curTueMorningClaim.id, buyers["Rosa Mendoza"], "Dresses", 349, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.COMPLETED)
    await addBundle(curTueMorningClaim.id, buyers["Juan dela Cruz"], 3, ["Tops", "Bottoms"], Platform.TIKTOK, PaymentType.PREPAID, 35, ItemStatus.COMPLETED)
    console.log(`✅ Cur Tue Morning — 1 item + 1 bundle (COMPLETED)`)

    // Cur Tue Afternoon — Maria Cruz normal shift
    await addItem(curTueAfternoonClaim.id, buyers["Ben Torres"], "Bags", 399, Platform.FACEBOOK, PaymentType.COD, 0, ItemStatus.COMPLETED)
    await addItem(curTueAfternoonClaim.id, buyers["Liza Bautista"], "Shoes", 299, Platform.FACEBOOK, PaymentType.PREPAID, 50, ItemStatus.COMPLETED)
    console.log(`✅ Cur Tue Afternoon — 2 items (COMPLETED)`)

    // Cur Wed Morning — Ana normal + Carlo backup on same shift
    // Ana's sales
    await addItem(curWedMorningClaim1.id, buyers["Maria Santos"], "Outerwear", 499, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.PENDING)
    await addBundle(curWedMorningClaim1.id, buyers["Pedro Garcia"], 2, ["Tops", "Bottoms"], Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.PENDING)
    // Carlo's backup sales
    await addItem(curWedMorningClaim2.id, buyers["Jenny Ramos"], "Dresses", 249, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.PENDING)
    await addItem(curWedMorningClaim2.id, buyers["Mark Aquino"], "Accessories", 99, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.PENDING)
    console.log(`✅ Cur Wed Morning — 4 items across 2 sellers (PENDING)`)

    // Cur Wed Evening — Maria Cruz backup on unassigned shift (large sale to trigger freebies)
    await addItem(curWedEveningClaim.id, buyers["Maria Santos"], "Tops", 249, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.PENDING)
    await addItem(curWedEveningClaim.id, buyers["Maria Santos"], "Dresses", 349, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.PENDING)
    await addItem(curWedEveningClaim.id, buyers["Maria Santos"], "Bags", 299, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.PENDING)
    // Maria Santos total = 249+349+299 = 897 → 1 freebie auto
    console.log(`✅ Cur Wed Evening — 3 items for Maria Santos (₱897 → 1 freebie)`)

    console.log("\n✨ Seed complete!")
}

main()
    .catch((e) => {
        console.error("❌ Seed failed:", e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })