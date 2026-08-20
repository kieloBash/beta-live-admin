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
    const name = process.env.SEED_ADMIN_NAME ?? "Admin"
    const username = process.env.SEED_ADMIN_USERNAME ?? "admin"
    const email = process.env.SEED_ADMIN_EMAIL ?? "admin@liveadmin.com"
    const password = process.env.SEED_ADMIN_PASSWORD ?? "admin123"

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            name,
            username,
            email,
            passwordHash,
            role: Role.ADMIN,
            isActive: true,
        },
    })

    console.log(`✅ Admin user ready: ${user.email} / @${user.username}`)
}

main()
    .catch((e) => {
        console.error("❌ Seed failed:", e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })