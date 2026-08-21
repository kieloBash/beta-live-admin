// prisma/seed.ts

import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../app/generated/prisma/client"
import { seedDevelopment } from "./seeds/development"
import { seedProduction } from "./seeds/production"

const adapter = new PrismaPg({
    connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
})

const prisma = new PrismaClient({ adapter })

const ENVIRONMENT = process.env.NODE_ENV

async function processSeed() {
    if (!ENVIRONMENT) {
        throw new Error("NODE_ENV not set — expected 'development' or 'production'")
    }

    switch (ENVIRONMENT) {
        case "development":
            console.log("SEEDING: development")
            await seedDevelopment(prisma)
            break
        case "production":
            console.log("SEEDING: production")
            await seedProduction(prisma)
            break
        default:
            throw new Error(`Unknown NODE_ENV: "${ENVIRONMENT}"`)
    }
}

processSeed()
    .catch((e) => {
        console.error(`❌ ${ENVIRONMENT} seed failed:`, e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })