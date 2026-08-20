import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "../app/generated/prisma/client";

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({
    adapter,
});

async function main() {
    console.log("🌱 Seeding database...")

    // ─── Admin user ───────────────────────────────────────────────────────────
    const name = process.env.SEED_ADMIN_NAME ?? "Admin"
    const username = process.env.SEED_ADMIN_USERNAME ?? "admin"
    const email = process.env.SEED_ADMIN_EMAIL ?? "admin@liveadmin.com"
    const password = process.env.SEED_ADMIN_PASSWORD ?? "admin123"
    const passwordHash = await bcrypt.hash(password, 12)

    const admin = await prisma.user.upsert({
        where: { email },
        update: {},
        create: { name, username, email, passwordHash, role: Role.ADMIN, isActive: true },
    })
    console.log(`✅ Admin user: ${admin.email} / @${admin.username}`)

    // ─── Seller user ──────────────────────────────────────────────────────────
    const sellerHash = await bcrypt.hash("seller123", 12)
    const seller = await prisma.user.upsert({
        where: { email: "seller@liveadmin.com" },
        update: {},
        create: {
            name: "Sample Seller",
            username: "seller",
            email: "seller@liveadmin.com",
            passwordHash: sellerHash,
            role: Role.SELLER,
            isActive: true,
        },
    })
    console.log(`✅ Seller user: ${seller.email} / @${seller.username}`)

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

        // Clear existing quick prices and recreate for clean seed
        await prisma.quickPrice.deleteMany({ where: { categoryId: category.id } })
        await prisma.quickPrice.createMany({
            data: cat.prices.map((price) => ({ categoryId: category.id, price })),
        })

        console.log(`✅ Category: ${category.name} (${cat.prices.length} quick prices)`)
    }

    // ─── Bundle Prices ────────────────────────────────────────────────────────
    const bundleData = [
        { componentPrices: [199, 199], bundleTotal: 350, pfDiscount: 30 },
        { componentPrices: [249, 249], bundleTotal: 450, pfDiscount: 40 },
        { componentPrices: [299, 299], bundleTotal: 550, pfDiscount: 50 },
        { componentPrices: [199, 249], bundleTotal: 400, pfDiscount: 35 },
        { componentPrices: [249, 299], bundleTotal: 499, pfDiscount: 50 },
        { componentPrices: [199, 199, 199], bundleTotal: 499, pfDiscount: 50 },
    ]

    // Clear and recreate bundles
    await prisma.bundlePrice.deleteMany()
    for (const bundle of bundleData) {
        await prisma.bundlePrice.create({ data: bundle })
        const label = bundle.componentPrices.join(" & ")
        console.log(`✅ Bundle: ${label} → ₱${bundle.bundleTotal}`)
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
        // Check if buyer exists by name
        let buyer = await prisma.buyer.findFirst({
            where: { name: buyerInfo.name },
        })

        if (!buyer) {
            buyer = await prisma.buyer.create({
                data: { name: buyerInfo.name },
            })
        }

        // Clear existing tag assignments
        await prisma.buyerTagAssignment.deleteMany({ where: { buyerId: buyer.id } })

        // Assign tags
        for (const tagName of buyerInfo.tagNames) {
            const tagId = tags[tagName]
            if (tagId) {
                await prisma.buyerTagAssignment.create({
                    data: { buyerId: buyer.id, tagId },
                })
            }
        }

        console.log(
            `✅ Buyer: ${buyer.name}${buyerInfo.tagNames.length > 0 ? ` (${buyerInfo.tagNames.join(", ")})` : ""}`
        )
    }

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