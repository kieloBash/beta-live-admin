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
            commissionRate: 0.05,
            dailyRate: 450,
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
            dailyRate: 450,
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
            commissionRate: 0.04,
            dailyRate: 450,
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

    // ─── Commission Brackets ─────────────────────────────────────────────────
    console.log("\n💰 Seeding commission brackets...")

    await prisma.commissionBracket.deleteMany()
    const brackets = [
        { loAmount: 0, hiAmount: 1000, rate: 0.0000, cashBonus: 0, sortOrder: 0 },
        { loAmount: 1000, hiAmount: 2000, rate: 0.0000, cashBonus: 0, sortOrder: 1 },
        { loAmount: 2000, hiAmount: 3000, rate: 0.0100, cashBonus: 0, sortOrder: 2 },
        { loAmount: 3000, hiAmount: 4000, rate: 0.0150, cashBonus: 50, sortOrder: 3 },
        { loAmount: 4000, hiAmount: 5000, rate: 0.0225, cashBonus: 75, sortOrder: 4 },
        { loAmount: 5000, hiAmount: 6000, rate: 0.0250, cashBonus: 100, sortOrder: 5 },
        { loAmount: 6000, hiAmount: 7000, rate: 0.0300, cashBonus: 250, sortOrder: 6 },
        { loAmount: 7000, hiAmount: null, rate: 0.0400, cashBonus: 500, sortOrder: 7 },
    ]
    for (const bracket of brackets) {
        await prisma.commissionBracket.create({ data: bracket })
    }
    console.log(`✅ ${brackets.length} commission brackets seeded`)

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
    console.log("\n📅 Seeding shifts & sales (2 weeks)...")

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
                shiftClaim: { include: { seller: { select: { commissionRate: true } } } },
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
        const commissionRate = sale.shiftClaim.seller.commissionRate
            ? Number(sale.shiftClaim.seller.commissionRate) : null
        const commissionAmount = commissionRate !== null ? totalAmount * commissionRate : null

        await prisma.sale.update({
            where: { id: saleId },
            data: { totalAmount, freebieCount, commissionRate, commissionAmount },
        })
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
            data: { name: categoryName, categoryId, platform, status, shiftClaimId },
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
                data: { name: categoryNames[i], categoryId, platform, status: itemStatus, shiftClaimId },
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
                bundleTotal: paymentType === PaymentType.PREPAID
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

    // ── WEEK 1 (previous week) — all COMPLETED/reconciled ─────────────────────

    // Mon — Ana morning, Carlo afternoon
    const w1Mon = prevWeekDays[0]
    const w1MonMorning = await upsertShift(w1Mon, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: w1MonMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1MonMorningClaim = await upsertClaim(w1MonMorning.id, seller1.id, seller1.id, ShiftClaimStatus.COMPLETED)

    const w1MonAfternoon = await upsertShift(w1Mon, ShiftType.AFTERNOON, seller2.id)
    await prisma.shift.update({ where: { id: w1MonAfternoon.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1MonAfternoonClaim = await upsertClaim(w1MonAfternoon.id, seller2.id, seller2.id, ShiftClaimStatus.COMPLETED)

    // Mon Morning — Ana: 6 items across 3 buyers → ₱1,296
    await addItem(w1MonMorningClaim.id, buyers["Maria Santos"], "Tops", 199, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1MonMorningClaim.id, buyers["Maria Santos"], "Bottoms", 249, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1MonMorningClaim.id, buyers["Maria Santos"], "Accessories", 149, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1MonMorningClaim.id, buyers["Juan dela Cruz"], "Dresses", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1MonMorningClaim.id, buyers["Juan dela Cruz"], "Shoes", 299, Platform.TIKTOK, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1MonMorningClaim.id, buyers["Ana Reyes"], "Tops", 149, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Mon Morning — Ana — 6 items`)

    // Mon Afternoon — Carlo: 5 items → ₱1,097
    await addItem(w1MonAfternoonClaim.id, buyers["Rosa Mendoza"], "Dresses", 349, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1MonAfternoonClaim.id, buyers["Rosa Mendoza"], "Bags", 299, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1MonAfternoonClaim.id, buyers["Pedro Garcia"], "Bottoms", 199, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1MonAfternoonClaim.id, buyers["Pedro Garcia"], "Tops", 99, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.JOYJOY)
    await addItem(w1MonAfternoonClaim.id, buyers["Liza Bautista"], "Shoes", 299, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Mon Afternoon — Carlo — 5 items`)

    // Tue — Ana morning, Maria Cruz evening
    const w1Tue = prevWeekDays[1]
    const w1TueMorning = await upsertShift(w1Tue, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: w1TueMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1TueMorningClaim = await upsertClaim(w1TueMorning.id, seller1.id, seller1.id, ShiftClaimStatus.COMPLETED)

    const w1TueEvening = await upsertShift(w1Tue, ShiftType.EVENING, seller3.id)
    await prisma.shift.update({ where: { id: w1TueEvening.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1TueEveningClaim = await upsertClaim(w1TueEvening.id, seller3.id, seller3.id, ShiftClaimStatus.COMPLETED)

    // Tue Morning — Ana: bundle + 3 items → ₱1,048
    await addBundle(w1TueMorningClaim.id, buyers["Mark Aquino"], 0, ["Tops", "Bottoms"], Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1TueMorningClaim.id, buyers["Mark Aquino"], "Accessories", 99, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1TueMorningClaim.id, buyers["Carlo Villanueva"], "Dresses", 299, Platform.TIKTOK, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1TueMorningClaim.id, buyers["Jenny Ramos"], "Bags", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Tue Morning — Ana — bundle + 3 items`)

    // Tue Evening — Maria Cruz: 5 items → ₱1,494
    await addItem(w1TueEveningClaim.id, buyers["Maria Santos"], "Outerwear", 399, Platform.FACEBOOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1TueEveningClaim.id, buyers["Maria Santos"], "Shoes", 299, Platform.FACEBOOK, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1TueEveningClaim.id, buyers["Ben Torres"], "Bags", 299, Platform.FACEBOOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1TueEveningClaim.id, buyers["Ben Torres"], "Tops", 149, Platform.FACEBOOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1TueEveningClaim.id, buyers["Liza Bautista"], "Dresses", 349, Platform.TIKTOK, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Tue Evening — Maria Cruz — 5 items`)

    // Wed — Carlo morning, Ana afternoon
    const w1Wed = prevWeekDays[2]
    const w1WedMorning = await upsertShift(w1Wed, ShiftType.MORNING, seller2.id)
    await prisma.shift.update({ where: { id: w1WedMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1WedMorningClaim = await upsertClaim(w1WedMorning.id, seller2.id, seller2.id, ShiftClaimStatus.COMPLETED)

    const w1WedAfternoon = await upsertShift(w1Wed, ShiftType.AFTERNOON, seller1.id)
    await prisma.shift.update({ where: { id: w1WedAfternoon.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1WedAfternoonClaim = await upsertClaim(w1WedAfternoon.id, seller1.id, seller1.id, ShiftClaimStatus.COMPLETED)

    // Wed Morning — Carlo: bundle + 4 items → ₱1,445
    await addBundle(w1WedMorningClaim.id, buyers["Juan dela Cruz"], 3, ["Tops", "Bottoms"], Platform.TIKTOK, PaymentType.PREPAID, 35, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1WedMorningClaim.id, buyers["Rosa Mendoza"], "Shoes", 349, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1WedMorningClaim.id, buyers["Rosa Mendoza"], "Bags", 299, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1WedMorningClaim.id, buyers["Ana Reyes"], "Outerwear", 399, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Wed Morning — Carlo — bundle + 4 items`)

    // Wed Afternoon — Ana: 6 items → ₱1,444
    await addItem(w1WedAfternoonClaim.id, buyers["Mark Aquino"], "Outerwear", 499, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1WedAfternoonClaim.id, buyers["Mark Aquino"], "Dresses", 249, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1WedAfternoonClaim.id, buyers["Jenny Ramos"], "Tops", 199, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1WedAfternoonClaim.id, buyers["Jenny Ramos"], "Bottoms", 249, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1WedAfternoonClaim.id, buyers["Carlo Villanueva"], "Shoes", 299, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1WedAfternoonClaim.id, buyers["Carlo Villanueva"], "Accessories", 149, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Wed Afternoon — Ana — 6 items`)

    // Thu — Maria Cruz morning
    const w1Thu = prevWeekDays[3]
    const w1ThuMorning = await upsertShift(w1Thu, ShiftType.MORNING, seller3.id)
    await prisma.shift.update({ where: { id: w1ThuMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1ThuMorningClaim = await upsertClaim(w1ThuMorning.id, seller3.id, seller3.id, ShiftClaimStatus.COMPLETED)

    // Thu Morning — Maria Cruz: 7 items → ₱1,943
    await addItem(w1ThuMorningClaim.id, buyers["Maria Santos"], "Outerwear", 499, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1ThuMorningClaim.id, buyers["Maria Santos"], "Dresses", 349, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1ThuMorningClaim.id, buyers["Maria Santos"], "Shoes", 299, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1ThuMorningClaim.id, buyers["Juan dela Cruz"], "Bags", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1ThuMorningClaim.id, buyers["Juan dela Cruz"], "Bottoms", 249, Platform.TIKTOK, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1ThuMorningClaim.id, buyers["Pedro Garcia"], "Tops", 199, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1ThuMorningClaim.id, buyers["Pedro Garcia"], "Accessories", 99, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Thu Morning — Maria Cruz — 7 items`)

    // Fri — Ana morning, Carlo afternoon, Maria Cruz evening
    const w1Fri = prevWeekDays[4]
    const w1FriMorning = await upsertShift(w1Fri, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: w1FriMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1FriMorningClaim = await upsertClaim(w1FriMorning.id, seller1.id, seller1.id, ShiftClaimStatus.COMPLETED)

    const w1FriAfternoon = await upsertShift(w1Fri, ShiftType.AFTERNOON, seller2.id)
    await prisma.shift.update({ where: { id: w1FriAfternoon.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1FriAfternoonClaim = await upsertClaim(w1FriAfternoon.id, seller2.id, seller2.id, ShiftClaimStatus.COMPLETED)

    const w1FriEvening = await upsertShift(w1Fri, ShiftType.EVENING, seller3.id)
    await prisma.shift.update({ where: { id: w1FriEvening.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1FriEveningClaim = await upsertClaim(w1FriEvening.id, seller3.id, seller3.id, ShiftClaimStatus.COMPLETED)

    // Fri Morning — Ana: 5 items → ₱1,294
    await addItem(w1FriMorningClaim.id, buyers["Liza Bautista"], "Outerwear", 399, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriMorningClaim.id, buyers["Liza Bautista"], "Dresses", 299, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriMorningClaim.id, buyers["Ben Torres"], "Bags", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriMorningClaim.id, buyers["Carlo Villanueva"], "Shoes", 249, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriMorningClaim.id, buyers["Carlo Villanueva"], "Tops", 149, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Fri Morning — Ana — 5 items`)

    // Fri Afternoon — Carlo: bundle + 4 items → ₱1,547
    await addBundle(w1FriAfternoonClaim.id, buyers["Maria Santos"], 2, ["Tops", "Bottoms"], Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriAfternoonClaim.id, buyers["Maria Santos"], "Accessories", 149, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriAfternoonClaim.id, buyers["Jenny Ramos"], "Outerwear", 399, Platform.TIKTOK, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriAfternoonClaim.id, buyers["Jenny Ramos"], "Dresses", 249, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Fri Afternoon — Carlo — bundle + 4 items`)

    // Fri Evening — Maria Cruz: 5 items → ₱1,395
    await addItem(w1FriEveningClaim.id, buyers["Mark Aquino"], "Outerwear", 499, Platform.FACEBOOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriEveningClaim.id, buyers["Mark Aquino"], "Bags", 299, Platform.FACEBOOK, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriEveningClaim.id, buyers["Ana Reyes"], "Shoes", 349, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriEveningClaim.id, buyers["Pedro Garcia"], "Dresses", 149, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1FriEveningClaim.id, buyers["Liza Bautista"], "Tops", 99, Platform.FACEBOOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Fri Evening — Maria Cruz — 5 items`)

    // Sat — Carlo morning (backup on unassigned), Ana afternoon
    const w1Sat = prevWeekDays[5]
    const w1SatMorning = await upsertShift(w1Sat, ShiftType.MORNING)
    await prisma.shift.update({ where: { id: w1SatMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1SatMorningClaim = await upsertClaim(w1SatMorning.id, seller2.id, null, ShiftClaimStatus.COMPLETED, true)

    const w1SatAfternoon = await upsertShift(w1Sat, ShiftType.AFTERNOON, seller1.id)
    await prisma.shift.update({ where: { id: w1SatAfternoon.id }, data: { status: ShiftStatus.COMPLETED } })
    const w1SatAfternoonClaim = await upsertClaim(w1SatAfternoon.id, seller1.id, seller1.id, ShiftClaimStatus.COMPLETED)

    // Sat Morning — Carlo: 6 items → ₱1,544
    await addItem(w1SatMorningClaim.id, buyers["Rosa Mendoza"], "Outerwear", 399, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1SatMorningClaim.id, buyers["Rosa Mendoza"], "Dresses", 299, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1SatMorningClaim.id, buyers["Carlo Villanueva"], "Bags", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1SatMorningClaim.id, buyers["Juan dela Cruz"], "Shoes", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1SatMorningClaim.id, buyers["Ben Torres"], "Bottoms", 199, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1SatMorningClaim.id, buyers["Ana Reyes"], "Tops", 149, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Sat Morning — Carlo (backup) — 6 items`)

    // Sat Afternoon — Ana: 5 items → ₱1,344
    await addItem(w1SatAfternoonClaim.id, buyers["Jenny Ramos"], "Outerwear", 499, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1SatAfternoonClaim.id, buyers["Jenny Ramos"], "Bags", 299, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1SatAfternoonClaim.id, buyers["Liza Bautista"], "Shoes", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1SatAfternoonClaim.id, buyers["Pedro Garcia"], "Dresses", 199, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w1SatAfternoonClaim.id, buyers["Mark Aquino"], "Accessories", 99, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W1 Sat Afternoon — Ana — 5 items`)

    // ── WEEK 2 (current week) — mix of COMPLETED and PENDING ──────────────────

    // Mon — Ana morning, Carlo afternoon
    const w2Mon = currentWeekDays[0]
    const w2MonMorning = await upsertShift(w2Mon, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: w2MonMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    const w2MonMorningClaim = await upsertClaim(w2MonMorning.id, seller1.id, seller1.id, ShiftClaimStatus.COMPLETED)

    const w2MonAfternoon = await upsertShift(w2Mon, ShiftType.AFTERNOON, seller2.id)
    await prisma.shift.update({ where: { id: w2MonAfternoon.id }, data: { status: ShiftStatus.ACTIVE } })
    const w2MonAfternoonClaim = await upsertClaim(w2MonAfternoon.id, seller2.id, seller2.id)

    // Mon Morning — Ana: 5 items → ₱1,244
    await addItem(w2MonMorningClaim.id, buyers["Maria Santos"], "Outerwear", 499, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w2MonMorningClaim.id, buyers["Maria Santos"], "Bags", 299, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w2MonMorningClaim.id, buyers["Juan dela Cruz"], "Dresses", 249, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w2MonMorningClaim.id, buyers["Ana Reyes"], "Shoes", 199, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w2MonMorningClaim.id, buyers["Carlo Villanueva"], "Tops", 149, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W2 Mon Morning — Ana — 5 items (SOLD_CONFIRMED)`)

    // Mon Afternoon — Carlo: pending reconciliation
    await addItem(w2MonAfternoonClaim.id, buyers["Rosa Mendoza"], "Dresses", 349, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.COMPLETED)
    await addItem(w2MonAfternoonClaim.id, buyers["Rosa Mendoza"], "Accessories", 149, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.COMPLETED)
    await addItem(w2MonAfternoonClaim.id, buyers["Ben Torres"], "Bags", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.COMPLETED)
    await addItem(w2MonAfternoonClaim.id, buyers["Liza Bautista"], "Shoes", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.COMPLETED)
    await addItem(w2MonAfternoonClaim.id, buyers["Mark Aquino"], "Outerwear", 399, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.COMPLETED)
    console.log(`✅ W2 Mon Afternoon — Carlo — 5 items (COMPLETED, pending reconciliation)`)

    // Tue — Maria Cruz morning, Ana afternoon
    const w2Tue = currentWeekDays[1]
    const w2TueMorning = await upsertShift(w2Tue, ShiftType.MORNING, seller3.id)
    await prisma.shift.update({ where: { id: w2TueMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    const w2TueMorningClaim = await upsertClaim(w2TueMorning.id, seller3.id, seller3.id, ShiftClaimStatus.COMPLETED)

    const w2TueAfternoon = await upsertShift(w2Tue, ShiftType.AFTERNOON, seller1.id)
    await prisma.shift.update({ where: { id: w2TueAfternoon.id }, data: { status: ShiftStatus.ACTIVE } })
    const w2TueAfternoonClaim = await upsertClaim(w2TueAfternoon.id, seller1.id, seller1.id)

    // Tue Morning — Maria Cruz: bundle + 4 items → ₱1,596
    await addBundle(w2TueMorningClaim.id, buyers["Maria Santos"], 4, ["Bottoms", "Shoes"], Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w2TueMorningClaim.id, buyers["Juan dela Cruz"], "Outerwear", 399, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.SOLD_CONFIRMED)
    await addItem(w2TueMorningClaim.id, buyers["Rosa Mendoza"], "Dresses", 349, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w2TueMorningClaim.id, buyers["Pedro Garcia"], "Bags", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    await addItem(w2TueMorningClaim.id, buyers["Carlo Villanueva"], "Tops", 149, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.SOLD_CONFIRMED)
    console.log(`✅ W2 Tue Morning — Maria Cruz — bundle + 4 items`)

    // Tue Afternoon — Ana: large session → ₱2,094
    await addItem(w2TueAfternoonClaim.id, buyers["Mark Aquino"], "Outerwear", 499, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.COMPLETED)
    await addItem(w2TueAfternoonClaim.id, buyers["Mark Aquino"], "Bags", 299, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.COMPLETED)
    await addItem(w2TueAfternoonClaim.id, buyers["Jenny Ramos"], "Dresses", 349, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.COMPLETED)
    await addItem(w2TueAfternoonClaim.id, buyers["Jenny Ramos"], "Shoes", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.COMPLETED)
    await addItem(w2TueAfternoonClaim.id, buyers["Liza Bautista"], "Outerwear", 399, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.COMPLETED)
    await addItem(w2TueAfternoonClaim.id, buyers["Ben Torres"], "Bottoms", 249, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.COMPLETED)
    console.log(`✅ W2 Tue Afternoon — Ana — 6 items (COMPLETED)`)

    // Wed — Carlo morning + Ana backup, Maria Cruz evening
    const w2Wed = currentWeekDays[2]
    const w2WedMorning = await upsertShift(w2Wed, ShiftType.MORNING, seller2.id)
    await prisma.shift.update({ where: { id: w2WedMorning.id }, data: { status: ShiftStatus.ACTIVE } })
    const w2WedMorningClaimCarlo = await upsertClaim(w2WedMorning.id, seller2.id, seller2.id)
    const w2WedMorningClaimAna = await upsertClaim(w2WedMorning.id, seller1.id, seller2.id, ShiftClaimStatus.ACTIVE, false)

    const w2WedEvening = await upsertShift(w2Wed, ShiftType.EVENING, seller3.id)
    await prisma.shift.update({ where: { id: w2WedEvening.id }, data: { status: ShiftStatus.ACTIVE } })
    const w2WedEveningClaim = await upsertClaim(w2WedEvening.id, seller3.id, seller3.id)

    // Wed Morning — Carlo: 5 items (PENDING)
    await addItem(w2WedMorningClaimCarlo.id, buyers["Maria Santos"], "Tops", 249, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.PENDING)
    await addItem(w2WedMorningClaimCarlo.id, buyers["Maria Santos"], "Bottoms", 299, Platform.SHOPEE, PaymentType.PREPAID, 50, ItemStatus.PENDING)
    await addItem(w2WedMorningClaimCarlo.id, buyers["Juan dela Cruz"], "Dresses", 349, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.PENDING)
    await addItem(w2WedMorningClaimCarlo.id, buyers["Ana Reyes"], "Bags", 299, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.PENDING)
    await addItem(w2WedMorningClaimCarlo.id, buyers["Pedro Garcia"], "Accessories", 99, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.PENDING)
    console.log(`✅ W2 Wed Morning — Carlo — 5 items (PENDING)`)

    // Wed Morning — Ana (backup): 4 items (PENDING)
    await addItem(w2WedMorningClaimAna.id, buyers["Jenny Ramos"], "Outerwear", 399, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.PENDING)
    await addItem(w2WedMorningClaimAna.id, buyers["Liza Bautista"], "Shoes", 299, Platform.TIKTOK, PaymentType.PREPAID, 50, ItemStatus.PENDING)
    await addItem(w2WedMorningClaimAna.id, buyers["Ben Torres"], "Tops", 149, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.PENDING)
    await addItem(w2WedMorningClaimAna.id, buyers["Carlo Villanueva"], "Dresses", 249, Platform.SHOPEE, PaymentType.COD, 0, ItemStatus.PENDING)
    console.log(`✅ W2 Wed Morning — Ana (backup) — 4 items (PENDING)`)

    // Wed Evening — Maria Cruz: 4 items → ₱1,296 (PENDING, triggers freebie)
    await addItem(w2WedEveningClaim.id, buyers["Maria Santos"], "Outerwear", 499, Platform.FACEBOOK, PaymentType.COD, 0, ItemStatus.PENDING)
    await addItem(w2WedEveningClaim.id, buyers["Maria Santos"], "Bags", 299, Platform.FACEBOOK, PaymentType.COD, 0, ItemStatus.PENDING)
    await addItem(w2WedEveningClaim.id, buyers["Mark Aquino"], "Shoes", 299, Platform.FACEBOOK, PaymentType.PREPAID, 50, ItemStatus.PENDING)
    await addItem(w2WedEveningClaim.id, buyers["Rosa Mendoza"], "Dresses", 199, Platform.TIKTOK, PaymentType.COD, 0, ItemStatus.PENDING)
    console.log(`✅ W2 Wed Evening — Maria Cruz — 4 items (PENDING)`)

    // Thu/Fri/Sat — open shifts assigned but not yet started
    const w2Thu = currentWeekDays[3]
    const w2Fri = currentWeekDays[4]
    const w2Sat = currentWeekDays[5]
    await upsertShift(w2Thu, ShiftType.MORNING, seller1.id)
    await upsertShift(w2Thu, ShiftType.AFTERNOON, seller2.id)
    await upsertShift(w2Fri, ShiftType.MORNING, seller1.id)
    await upsertShift(w2Fri, ShiftType.AFTERNOON, seller3.id)
    await upsertShift(w2Fri, ShiftType.EVENING, seller2.id)
    await upsertShift(w2Sat, ShiftType.MORNING)
    await upsertShift(w2Sat, ShiftType.AFTERNOON, seller1.id)

    console.log(`✅ Thu–Sat open shifts created`)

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