// prisma/seed.ts

import { PrismaClient, Role, ShiftClaimStatus, ShiftStatus, ShiftType } from "@/app/generated/prisma/client"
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

    for (const cat of categoryData) {
        const category = await prisma.category.upsert({
            where: { name: cat.name },
            update: {},
            create: { name: cat.name },
        })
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
    for (const bundle of bundleData) {
        await prisma.bundlePrice.create({ data: bundle })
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
    for (const buyerInfo of buyerData) {
        let buyer = await prisma.buyer.findFirst({ where: { name: buyerInfo.name } })
        if (!buyer) {
            buyer = await prisma.buyer.create({ data: { name: buyerInfo.name } })
        }
        await prisma.buyerTagAssignment.deleteMany({ where: { buyerId: buyer.id } })
        for (const tagName of buyerInfo.tagNames) {
            const tagId = tags[tagName]
            if (tagId) {
                await prisma.buyerTagAssignment.create({ data: { buyerId: buyer.id, tagId } })
            }
        }
        console.log(`✅ Buyer: ${buyer.name}`)
    }

    // ─── Shifts ───────────────────────────────────────────────────────────────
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

    // ── PREVIOUS WEEK — completed shifts ──────────────────────────────────────
    const prevMon = prevWeekDays[0]

    const prevMonMorning = await upsertShift(prevMon, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: prevMonMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    await upsertClaim(prevMonMorning.id, seller1.id, seller1.id, ShiftClaimStatus.COMPLETED)
    console.log(`✅ Prev Mon Morning — Ana (assigned, completed)`)

    const prevMonAfternoon = await upsertShift(prevMon, ShiftType.AFTERNOON, seller2.id)
    await prisma.shift.update({ where: { id: prevMonAfternoon.id }, data: { status: ShiftStatus.COMPLETED } })
    await upsertClaim(prevMonAfternoon.id, seller1.id, seller2.id, ShiftClaimStatus.COMPLETED, false)
    console.log(`✅ Prev Mon Afternoon — Carlo assigned, Ana backup (unacknowledged)`)

    const prevWed = prevWeekDays[2]
    const prevWedEvening = await upsertShift(prevWed, ShiftType.EVENING)
    await prisma.shift.update({ where: { id: prevWedEvening.id }, data: { status: ShiftStatus.COMPLETED } })
    await upsertClaim(prevWedEvening.id, seller3.id, null, ShiftClaimStatus.COMPLETED, true)
    console.log(`✅ Prev Wed Evening — unassigned, Maria backup (acknowledged)`)

    const prevFri = prevWeekDays[4]
    const prevFriMorning = await upsertShift(prevFri, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: prevFriMorning.id }, data: { status: ShiftStatus.COMPLETED } })
    await upsertClaim(prevFriMorning.id, seller1.id, seller1.id, ShiftClaimStatus.COMPLETED)
    await upsertClaim(prevFriMorning.id, seller2.id, seller1.id, ShiftClaimStatus.COMPLETED, true)
    console.log(`✅ Prev Fri Morning — Ana (assigned), Carlo backup (multi-seller, completed)`)

    // ── CURRENT WEEK — active/open shifts ─────────────────────────────────────
    const curMon = currentWeekDays[0]

    await upsertShift(curMon, ShiftType.MORNING, seller1.id)
    console.log(`✅ Cur Mon Morning — Ana assigned (OPEN)`)

    const curMonAfternoon = await upsertShift(curMon, ShiftType.AFTERNOON, seller2.id)
    await prisma.shift.update({ where: { id: curMonAfternoon.id }, data: { status: ShiftStatus.ACTIVE } })
    await upsertClaim(curMonAfternoon.id, seller2.id, seller2.id)
    console.log(`✅ Cur Mon Afternoon — Carlo assigned & claimed (ACTIVE)`)

    await upsertShift(curMon, ShiftType.EVENING)
    console.log(`✅ Cur Mon Evening — unassigned (OPEN)`)

    const curTue = currentWeekDays[1]
    const curTueMorning = await upsertShift(curTue, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: curTueMorning.id }, data: { status: ShiftStatus.ACTIVE } })
    await upsertClaim(curTueMorning.id, seller2.id, seller1.id, ShiftClaimStatus.ACTIVE, false)
    console.log(`✅ Cur Tue Morning — Ana assigned, Carlo backup (unacknowledged)`)

    const curTueAfternoon = await upsertShift(curTue, ShiftType.AFTERNOON, seller3.id)
    await prisma.shift.update({ where: { id: curTueAfternoon.id }, data: { status: ShiftStatus.ACTIVE } })
    await upsertClaim(curTueAfternoon.id, seller3.id, seller3.id)
    console.log(`✅ Cur Tue Afternoon — Maria assigned & claimed (ACTIVE)`)

    const curWed = currentWeekDays[2]
    const curWedMorning = await upsertShift(curWed, ShiftType.MORNING, seller1.id)
    await prisma.shift.update({ where: { id: curWedMorning.id }, data: { status: ShiftStatus.ACTIVE } })
    await upsertClaim(curWedMorning.id, seller1.id, seller1.id)
    await upsertClaim(curWedMorning.id, seller2.id, seller1.id, ShiftClaimStatus.ACTIVE, false)
    console.log(`✅ Cur Wed Morning — Ana (assigned), Carlo backup (multi-seller)`)

    const curWedEvening = await upsertShift(curWed, ShiftType.EVENING)
    await prisma.shift.update({ where: { id: curWedEvening.id }, data: { status: ShiftStatus.ACTIVE } })
    await upsertClaim(curWedEvening.id, seller3.id, null, ShiftClaimStatus.ACTIVE, false)
    console.log(`✅ Cur Wed Evening — unassigned, Maria backup (unacknowledged)`)

    const curThu = currentWeekDays[3]
    await upsertShift(curThu, ShiftType.MORNING, seller2.id)
    console.log(`✅ Cur Thu Morning — Carlo assigned (OPEN)`)

    const curFri = currentWeekDays[4]
    await upsertShift(curFri, ShiftType.MORNING, seller1.id)
    await upsertShift(curFri, ShiftType.AFTERNOON, seller2.id)
    await upsertShift(curFri, ShiftType.EVENING, seller3.id)
    console.log(`✅ Cur Fri — Morning/Afternoon/Evening all assigned (OPEN)`)

    const curSat = currentWeekDays[5]
    await upsertShift(curSat, ShiftType.MORNING)
    console.log(`✅ Cur Sat Morning — unassigned (OPEN)`)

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