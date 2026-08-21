import { PrismaClient } from "@/app/generated/prisma/client"
import { Role } from "@/types"
import bcrypt from "bcryptjs"

type Prisma = InstanceType<typeof PrismaClient>

export async function seedProduction(prisma: Prisma) {
    console.log("🌱 Seeding production database...\n")

    const adminUsername = process.env.SEED_ADMIN_USERNAME ?? "admin"
    const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@liveadmin.com"
    const defaultPassword = process.env.SEED_ADMIN_PASSWORD ?? "LiveAdmin2026!"
    const defaultPasswordSeller = process.env.SEED_DEFAULT_SELLER_PASSWORD ?? "LiveAdminSeller2026!"

    const passwordHash = await bcrypt.hash(defaultPassword, 12)
    const passwordHashSeller = await bcrypt.hash(defaultPasswordSeller, 12)

    // ─── Users ────────────────────────────────────────────────────────────────
    console.log("👤 Creating users...")

    const admin = await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
            name: "Admin",
            username: adminUsername,
            email: adminEmail,
            passwordHash,
            role: Role.ADMIN,
            isActive: true,
            dailyRate: 0,
        },
    })
    console.log(`  ✅ Admin: ${admin.email}`)

    const sellers = [
        { name: "Jai", username: "jai", email: "jai@liveadmin.com" },
        { name: "Shein", username: "shein", email: "shein@liveadmin.com" },
        { name: "Jizziah", username: "jizziah", email: "jizziah@liveadmin.com" },
        { name: "Aliah", username: "aliah", email: "aliah@liveadmin.com" },
        { name: "Chan", username: "chan", email: "chan@liveadmin.com" },
    ]

    for (const seller of sellers) {
        const user = await prisma.user.upsert({
            where: { email: seller.email },
            update: {},
            create: {
                name: seller.name,
                username: seller.username,
                email: seller.email,
                passwordHash: passwordHashSeller,
                role: Role.SELLER,
                isActive: true,
                dailyRate: 450,
            },
        })
        console.log(`  ✅ Seller: ${user.email}`)
    }

    // ─── Commission Brackets ──────────────────────────────────────────────────
    console.log("\n💰 Creating commission brackets...")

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
        const hi = bracket.hiAmount ? `₱${bracket.hiAmount.toLocaleString()}` : "up"
        console.log(`  ✅ ₱${bracket.loAmount.toLocaleString()} – ${hi} → ${(bracket.rate * 100).toFixed(2)}% + ₱${bracket.cashBonus} bonus`)
    }

    // ─── Categories + Quick Prices ────────────────────────────────────────────
    console.log("\n🏷️  Creating categories...")

    await prisma.quickPrice.deleteMany()
    await prisma.category.deleteMany()

    const categoryData = [
        {
            name: "Blazer",
            prices: [99, 159, 179, 199, 249, 299, 349, 399],
        },
        {
            name: "Blouse",
            prices: [39, 59, 79, 99, 129],
        },
        {
            name: "Tweed",
            prices: [159, 179, 199, 249, 299, 349, 399],
        },
    ]

    for (const cat of categoryData) {
        const category = await prisma.category.create({
            data: {
                name: cat.name,
                quickPrices: {
                    create: cat.prices.map((price) => ({ price })),
                },
            },
        })
        console.log(`  ✅ ${category.name}: ${cat.prices.map((p) => `₱${p}`).join(", ")}`)
    }

    // ─── Bundle Prices ────────────────────────────────────────────────────────
    console.log("\n📦 Creating bundle prices...")

    await prisma.bundlePrice.deleteMany()

    // pfDiscount = discountedTotal - pfTotal
    const bundleData = [
        { componentPrices: [259, 299], bundleTotal: 518, pfTotal: 438 },
        { componentPrices: [259, 259], bundleTotal: 478, pfTotal: 398 },
        { componentPrices: [299, 299], bundleTotal: 558, pfTotal: 478 },
        { componentPrices: [299, 359], bundleTotal: 618, pfTotal: 538 },
        { componentPrices: [359, 359], bundleTotal: 678, pfTotal: 638 },
        { componentPrices: [359, 399], bundleTotal: 718, pfTotal: 638 },
        { componentPrices: [399, 399], bundleTotal: 758, pfTotal: 678 },
    ]

    for (const bundle of bundleData) {
        const pfDiscount = bundle.bundleTotal - bundle.pfTotal
        await prisma.bundlePrice.create({
            data: {
                componentPrices: bundle.componentPrices,
                bundleTotal: bundle.bundleTotal,
                pfDiscount,
            },
        })
        const label = bundle.componentPrices.map((p) => `₱${p}`).join(" & ")
        console.log(
            `  ✅ ${label} → ₱${bundle.bundleTotal} (PF: ₱${bundle.pfTotal}, discount: ₱${pfDiscount})`
        )
    }

    // ─── Buyer Tags ───────────────────────────────────────────────────────────
    console.log("\n🏷️  Creating buyer tags...")

    const tagNames = [
        "Frequent Buyer",
        "VIP",
        "COD Only",
        "Problematic",
        "New Buyer",
    ]

    for (const name of tagNames) {
        await prisma.buyerTag.upsert({
            where: { name },
            update: {},
            create: { name },
        })
        console.log(`  ✅ ${name}`)
    }

    // ─── Settings ─────────────────────────────────────────────────────────────
    console.log("\n⚙️  Creating default settings...")

    const defaultSettings = [
        { key: "freebie_threshold", value: "800" },
        { key: "pf_discount_default", value: "50" },
        { key: "shift_morning_start", value: "5" },
        { key: "shift_morning_end", value: "10" },
        { key: "shift_afternoon_start", value: "11" },
        { key: "shift_afternoon_end", value: "17" },
        { key: "shift_evening_start", value: "18" },
        { key: "shift_evening_end", value: "24" },
        { key: "buyer_similarity_threshold", value: "0.3" },
        { key: "daily_email_enabled", value: "false" },
        { key: "daily_email_recipients", value: "" },
        { key: "daily_email_time", value: "23:59" },
        { key: "aging_alert_days", value: "3" },
        { key: "auto_tag_enabled", value: "true" },
        { key: "auto_tag_purchase_threshold", value: "5" },
        { key: "seller_weekly_item_target", value: "0" },
        { key: "seller_weekly_revenue_target", value: "0" },
        {
            key: "copy_message_template",
            value: [
                "Hi [buyer]! 🛍️",
                "",
                "Here's your order summary:",
                "[items_detailed]",
                "",
                "Total: [total]",
                "Freebies: [freebies]",
                "Payment: [payment]",
                "Platform: [platform]",
                "",
                "Thank you for your purchase! 💕",
            ].join("\n"),
        },
    ]

    for (const setting of defaultSettings) {
        await prisma.setting.upsert({
            where: { key: setting.key },
            update: {},
            create: setting,
        })
        console.log(`  ✅ ${setting.key}`)
    }

    // ─── Done ─────────────────────────────────────────────────────────────────
    console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ Production seed complete!

🔐 Default password: ${defaultPassword}
   (set SEED_PROD_PASSWORD to override)

📋 Accounts created:
   admin@liveadmin.com   → ADMIN
   jai@liveadmin.com     → SELLER
   shein@liveadmin.com   → SELLER
   jizziah@liveadmin.com → SELLER
   aliah@liveadmin.com   → SELLER
   chan@liveadmin.com    → SELLER

⚠️  IMPORTANT: Change all passwords after first login!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `)
}