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
    const email = process.env.SEED_ADMIN_EMAIL ?? "admin@liveadmin.com"
    const password = process.env.SEED_ADMIN_PASSWORD ?? "admin123"

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            name,
            email,
            passwordHash,
            role: Role.ADMIN,
            isActive: true,
        },
    })

    console.log(`✅ Admin user ready: ${user.email}`)
}

main()
    .catch((e) => {
        console.error("❌ Seed failed:", e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })